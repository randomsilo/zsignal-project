# zsignal-web

A small Flask UI over the `zsignal` CLI, with a dark, fixed-width "military
terminal" look (`static/css/terminal.css`, no CDN or web fonts, since this is
meant to run in the field without internet). Sent traffic is orange and
received traffic is green. The layout is kept tight for small screens like a
Chromebook.

The nav bar is **STATION** (the main screen), **OVERWATCH**, **ECHO MODE**,
**SEND**, **LISTEN**, **SETTINGS** and a **language** dropdown. Send, Listen
and Settings are kept for raw send/receive and hardware configuration.

For how the stations, channels and Overwatch fit together in the field, see
[`../NETWORK.md`](../NETWORK.md).

Expects `zsignal` to exist as a peer folder (`../zsignal`) — `app.py` adds that
to `sys.path` and imports it directly (`send_text()` from `zsignal/cli.py`,
`LiveListener` from `zsignal/live_listen.py`), rather than shelling out.

## Run (Docker)

From the repo root, after running `./setup.sh` once to confirm Docker is
installed:

```
docker compose up -d zsignal-web
```

Then open `http://127.0.0.1:5055/` (or `http://<machine-ip>:5055/` from
another computer on the LAN — the container binds `0.0.0.0` by default).
The container mounts the host's `/dev` (limited to serial ports and sound
devices), so it starts with or without the Digirig plugged in and sees it
when it's attached later. Pick the sound card and serial port under
**SETTINGS** (`aplay -l`, `ls /dev/ttyUSB* /dev/serial/by-id/`), or turn on
**USB AUTO** to have them found before each transmit.

## Saved data

Everything the app saves lives in the `zsignal-web-data` Docker volume,
mounted at `/data`, so it survives restarts and rebuilds:

| File | Contents |
|---|---|
| `settings.json` | Settings, Overwatch on/off, and the last From/To/Optional/Structure |
| `sent.jsonl` | Every sent message, one JSON object per line (`promoted_of` on a Promote) |
| `received.jsonl` | Every received decode (including failures), one per line |

The logs are append-only and never trimmed; only the newest 1000 entries of
each are loaded at startup. To read them or take a copy:

```
docker compose exec zsignal-web tail /data/received.jsonl
docker compose cp zsignal-web:/data/received.jsonl .
```

To start the logs fresh, delete the two `.jsonl` files and restart:
`docker compose exec zsignal-web rm /data/sent.jsonl /data/received.jsonl`
then `docker compose restart zsignal-web`. (`docker compose down -v` also
works but deletes `settings.json` too.) Run outside Docker, the files go in
`zsignal-web/` instead (git-ignored).

## Settings

Set the audio device and PTT method (serial port for a Digirig-style USB
interface, or a GPIO pin) on the Settings screen before using Station, Send or
Listen.

## Message format

Station messages go on the wire as one zsignal text payload: a single CSV
record (RFC 4180) of five fields.

```
From,To,Optional,Structure,Message
KJ5EZH /HOME,WSAR737 /TANGO1,Anything,Neighborhood|Checkpoints|Main Road,This is a test
```

| Field | Contents |
|---|---|
| From | sender callsign, optionally with a `/POST` suffix |
| To | receiver callsign (with or without `/POST`), or `CQ` for all stations |
| Optional | free text, may be empty |
| Structure | `\|`-separated path that files the message in the tree, may be empty |
| Message | the message, UTF-8 (any script) |

A field is quoted only when it contains a comma, quote or newline, to save
airtime. Payloads in the old `SENDER>RECEIVER:MESSAGE` format still display
(no Optional/Structure); anything else shows as raw text. The parser takes
any payload with five or more comma-separated fields as a message, so a raw
Send-screen payload like `a,b,c,d,e` will display as one.

## Station

Three columns (stacked on a narrow screen):

- **Structure** (left): a tree of every Structure path seen on a message.
  **Unfiltered** shows everything; selecting a node shows the messages filed
  at that node or anywhere below it, with a count per node, and puts its
  path in the Transmit card's Structure field (Unfiltered clears it). The tree keeps
  paths after their messages are cleared from the log; its **CLEAR**
  rebuilds it from the messages currently in the log. Kept per browser.
- **Transmit** (middle): From, To, Optional, Structure (suggests paths from
  the tree) and Message. From and To are auto-uppercased; all but Message
  are remembered between visits. Below the button: the payload size and
  estimated airtime, red past 25 s. Click the TRANSMIT header to fold the
  card to a thin strip (or just its header on a narrow screen) and give the
  log more room; remembered per browser. **Transmit** stops the receiver, sends,
  then turns the receiver back on.
- **Messages** (right): sent (`TX`, orange) and received (`RX`, green),
  newest on top, filtered by the tree. Every message that decodes is shown,
  including ones the decoder flagged as damaged; the flagged bytes are only
  marked on the **LISTEN** hex dump. **RX ON/OFF** toggles the receiver.
  **EXPORT** downloads the whole log as `station_YYYYMMDD_hhmmss.csv` (UTC)
  for keeping a station log; **IMPORT** merges such a CSV back in, skipping
  rows already present (column layout in `log_csv.py`). **CLEAR** deletes
  every sent and received message on the server, for every browser, after
  asking -- export first to keep a copy.

## Overwatch

The neighborhood's command-and-control station. **OVERWATCH** (blue when
on, remembered in settings) adds a **PROMOTE** button to each received
message (at the front of the line, so the buttons line up), which re-transmits it unchanged so every station on the net hears
it -- clients can't hear each other directly (see `../NETWORK.md`). The
re-sent copy is tagged `PROMOTED` in the log and the original's button turns
to `PROMOTED` (it can still be pressed to send it again). Overwatch never
transmits on its own.

## Echo Mode

A link test. While **ECHO MODE** is on (amber), each received message
addressed to this station (`To` is `CQ`, your full From, or your bare
callsign) is sent back to its sender after a 2s pause, with the same Optional
and Structure and `ECHO: ` in front of the message. An old-format message is
echoed in the old format; a raw payload is echoed as `ECHO: <text>`. Turning
it on also turns the receiver on. To keep two stations in Echo Mode from
bouncing forever, it never echoes your own messages or anything that
already starts with `ECHO: `. Messages the decoder flagged as damaged are
echoed too: a flagged bit is low-confidence, not necessarily wrong (see
`classify_chord` in `zsignal/protocol.py`), and the echo shows the other
station exactly what was heard. Outright decode failures are never echoed.

Echo Mode runs in the browser (`app.js`), so the page has to stay open. It
always starts off after a reload, so the station never transmits on its own
just because a tab was reopened.

## Language

The dropdown in the nav bar switches the screen labels between the culture
codes in `static/js/i18n.js` (one table per language, shared by its
locales; Arabic, Persian, Pashto, Urdu, Kashmiri and Hebrew switch the
layout to right-to-left). It's remembered per browser and changes only the
labels -- message text is sent and shown exactly as typed or pasted, in any
script. RX/TX/PTT/GPIO/HEX stay as-is in every language. Tables marked
`review: true` were machine-drafted and need checking by a native speaker;
Kashmiri (`ks-Arab-IN`) uses the Urdu table for now. Non-Latin scripts need
Noto fonts on the machine running the browser (`../setup.sh` checks).

To add or fix a language, edit its table in `i18n.js`; a missing key falls
back to English.

## Platform notes

- **Send** works on Windows and Linux (Windows plays audio via `winsound`, no
  device selection there -- set the interface as the Windows default playback
  device in Sound settings instead of using the device field).
- **Listen** requires Linux (`arecord`) — zsignal's Windows audio path has no
  recording implementation yet, so the Listen screen will report an error if
  started from Windows.
- The Listen screen segments the live audio stream into distinct messages by
  detecting ~1 second of silence after a transmission, then decodes each
  segment independently (see `zsignal/live_listen.py`). Each decoded message
  renders as three stacked lines (text / high-nibble hex / low-nibble hex per
  byte column), in the style of an old mainframe hex-dump editor, newest on
  top.
