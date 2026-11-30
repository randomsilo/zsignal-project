# Neighborhood emergency network

How to set up zsignal as a neighborhood's local communication network after
a disaster: one **Overwatch** (neighborhood command and control) and a set
of client stations, each a radio + Digirig + a laptop running zsignal-web.

## Stations

| Station | Example From | Structure it files under |
|---|---|---|
| Overwatch (command and control) | `KJ5EZH /OVERWATCH` | `Neighborhood` |
| Police station | `XX0XXX /POLICE` | `Neighborhood\|Police` |
| Fire station | `XX0XXX /FIRE` | `Neighborhood\|Fire` |
| Aid station | `XX0XXX /AID` | `Neighborhood\|Aid Station` |
| Checkpoint: Main Road | `XX0XXX /MAIN` | `Neighborhood\|Checkpoints\|Main Road` |
| Checkpoint: Back Way | `XX0XXX /BACK` | `Neighborhood\|Checkpoints\|Back Way` |
| Checkpoint: Dock | `XX0XXX /DOCK` | `Neighborhood\|Checkpoints\|Dock` |

`From`/`To` are a callsign plus an optional `/POST` suffix, so one licensed
operator can run several posts. A message addressed to a bare callsign
(`XX0XXX`) reaches every post of that operator; `XX0XXX /FIRE` reaches only
that post; `CQ` reaches everyone. Agree on the Structure paths before the
event: the tree on every station is built from them, and a typo makes a new
branch.

## Channel plan

Every radio carries the same memory channels. Fill in the frequencies with
ones your operators are licensed for (see *Licensing* below).

| | Receive | Transmit | Who uses it |
|---|---|---|---|
| **Channel A** (net) | F1 | F2 (F1 + offset) | every client station |
| **Overwatch net** | F2 | F1 | Overwatch only (Channel A reversed) |
| **Channel B-*n*** (private) | Pn | Pn (simplex) | client station *n* and Overwatch |

- **F1** is Overwatch's transmit frequency; every client listens there.
- **F2** is Overwatch's receive frequency; every client transmits there.
  On a Baofeng that's a split (duplex) channel: frequency F1, offset
  direction and size set so TX lands on F2 -- the same way a repeater
  channel is programmed (in CHIRP: Duplex `+` or `-`, Offset = |F2 - F1|).
- Each client also gets one **private** simplex channel, Pn, that only it and
  Overwatch use.

### Why Overwatch has a PROMOTE button

Clients transmit on F2 and listen on F1, so **clients cannot hear each
other** -- only Overwatch hears them. That's deliberate: Overwatch decides
what everyone needs to know. To pass a message on, Overwatch switches
OVERWATCH on in zsignal-web and presses **PROMOTE** next to the received
message; it's re-transmitted unchanged on F1 and every station hears it
(the sender hears its own message come back, which doubles as a delivery
receipt). Promoted messages are tagged `PROMOTED` in Overwatch's log.

### Private traffic

To send something to one station only, Overwatch turns the radio to that
station's Channel B-*n*, transmits with `To` set to that station, and turns
back to the Overwatch net channel. The client stays on Channel A and turns to
its Channel B when told to (or monitors it on a second radio).

zsignal can't change channels for you: a Baofeng UV-5R has no computer
control of its channel, and the Digirig only carries audio and PTT. It's a
knob turn, so build it into the routine:

- While Overwatch is on a private channel it **can't hear the net**. Keep
  private exchanges short, or give Overwatch a second radio for them.
- On client radios, **turn dual watch (TDR) off**. With it on, a Baofeng can
  transmit on whichever channel last had activity -- a client could end up
  transmitting on F1 over the top of Overwatch.

## Airtime

zsignal moves about 16 bytes a second, plus about 2 s of fixed overhead
(preamble, silence padding, PTT delays). The Transmit card shows each
message's size and estimated airtime as you type, and turns red past 25 s
(the receiver gives up on a transmission at 30 s).

- A typical message -- `XX0XXX /MAIN,KJ5EZH /OVERWATCH,,Neighborhood|Checkpoints|Main Road,Road clear` --
  is 77 bytes, ~6.3 s.
- Text is sent as UTF-8: Latin letters are 1 byte, Arabic/Hebrew/Cyrillic
  2 bytes, and Thai/Khmer/Burmese/Ethiopic/Hindi/Korean 3 bytes per
  character. A sentence in those scripts can take three times the airtime.
- Keep Structure paths and post suffixes short; they ride along with every
  message.

## Languages

Each station picks its own screen language from the dropdown in the nav bar
(remembered per browser); it changes only the labels, not what's sent. Text
pasted from Google Translate, or typed, goes on the air as-is in any script,
and every station displays it correctly if its browser has the fonts
(`./setup.sh` checks for them). Two script-specific gotchas:

- **Burmese**: some phones and keyboards still produce Zawgyi-encoded text
  rather than Unicode. It looks right on the sender's screen and garbled on
  everyone else's. Use a Unicode keyboard (or paste from Google Translate,
  which outputs Unicode).
- Several translation tables were machine-drafted and are marked
  `review: true` in `zsignal-web/static/js/i18n.js`; have a native speaker
  check them before depending on them.

## Licensing

Pick frequencies the operators are licensed to use, identify as that
service's rules require, and check that the service allows data/tone
transmissions like zsignal's. zsignal doesn't encrypt anything and isn't
meant to: everything sent is readable by anyone who decodes it.
