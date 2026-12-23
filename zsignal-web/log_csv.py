"""CSV export / import of the station log (sent + received), for keeping a
station log on file.

One row per message, oldest first:

  utc_time, epoch, direction, from, to, optional, structure, message,
  status, duration_s, hex, raw

utc_time is ISO 8601 UTC; epoch is the exact timestamp that import uses to
recognize rows it already has. from..message are split out of the wire
format for reading (see zsignal-web/README.md); raw is the text exactly as
sent or received, and is what import restores. status lists flags
separated by spaces: NO_DEVICE (logged, never on the air), PROMOTED,
CORRUPTED (decoded with flagged bits), TRUNCATED (no end-of-frame marker),
IMPORTED.

Received messages can contain anything, so text cells that a spreadsheet
would run as a formula (starting = + - @ tab CR) get a leading "'", and
import takes it off again.
"""

import csv
import io
from datetime import datetime, timezone

COLUMNS = ["utc_time", "epoch", "direction", "from", "to", "optional",
           "structure", "message", "status", "duration_s", "hex", "raw"]
TEXT_COLUMNS = ("from", "to", "optional", "structure", "message", "raw")
_FORMULA_START = ("=", "+", "-", "@", "\t", "\r", "'")


def _protect(s):
    return "'" + s if s.startswith(_FORMULA_START) else s


def _unprotect(s):
    return s[1:] if len(s) > 1 and s[0] == "'" and s[1] in "".join(_FORMULA_START) else s


def parse_message(text):
    """Mirror of parseMessage() in static/js/app.js: the five wire fields,
    or None for a raw (unstructured) payload."""
    try:
        f = next(csv.reader(io.StringIO(text, newline="")))
    except (csv.Error, StopIteration):
        f = []
    if len(f) >= 5:
        return {"from": f[0], "to": f[1], "optional": f[2],
                "structure": "|".join(p.strip() for p in f[3].split("|") if p.strip()),
                "message": ",".join(f[4:])}
    gt = text.find(">")
    if gt > 0:
        rest = text[gt + 1:]
        colon = rest.find(":")
        if colon > 0:
            return {"from": text[:gt], "to": rest[:colon], "optional": "",
                    "structure": "", "message": rest[colon + 1:]}
    return None


def _utc(ts):
    return datetime.fromtimestamp(ts, timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")[:-4] + "Z"


def rows(sent, received):
    """Log entries -> CSV row dicts, oldest first. Failed decodes are skipped."""
    out = []
    promoted = {e["promoted_of"] for e in sent if e.get("promoted_of") is not None}
    for e in sent:
        status = []
        if e.get("no_device"):
            status.append("NO_DEVICE")
        if e.get("promoted_of") is not None or e.get("promoted"):
            status.append("PROMOTED")
        out.append(("TX", e, e.get("text", ""), status, e.get("duration"), e.get("hex", "")))
    for e in received:
        if not e.get("ok"):
            continue
        r = e.get("result", {})
        status = []
        if r.get("corrupted") or r.get("flagged"):
            status.append("CORRUPTED")
        if r.get("found_end") is False:
            status.append("TRUNCATED")
        if e["ts"] in promoted or e.get("promoted"):
            status.append("PROMOTED")
        out.append(("RX", e, r.get("text", ""), status, None, r.get("hex", "")))
    result = []
    for direction, e, text, status, duration, hexstr in sorted(out, key=lambda x: x[1]["ts"]):
        if e.get("imported"):
            status.append("IMPORTED")
        m = parse_message(text) or {"from": "", "to": "", "optional": "",
                                    "structure": "", "message": text}
        row = {"utc_time": _utc(e["ts"]), "epoch": "%.6f" % e["ts"], "direction": direction,
               "status": " ".join(status),
               "duration_s": "" if duration is None else "%.2f" % duration,
               "hex": hexstr, "raw": text, **m}
        for k in TEXT_COLUMNS:
            row[k] = _protect(row[k])
        result.append(row)
    return result


def export_csv(sent, received):
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=COLUMNS, lineterminator="\r\n")
    w.writeheader()
    w.writerows(rows(sent, received))
    # BOM so Excel opens non-ASCII (Arabic, Persian, ...) text as UTF-8.
    return "﻿" + buf.getvalue()


def _ts(row):
    try:
        return float(row["epoch"])
    except (KeyError, TypeError, ValueError):
        pass
    t = (row.get("utc_time") or "").strip()
    if not t:
        raise ValueError("no epoch or utc_time")
    dt = datetime.fromisoformat(t.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.timestamp()


def import_csv(data, sent, received):
    """Parse an exported CSV into new log entries, skipping rows already in
    the logs (same direction, timestamp and text).

    Returns (new_sent, new_received, skipped, errors). Entries are marked
    imported, so Echo Mode never answers them.
    """
    text = data.decode("utf-8-sig") if isinstance(data, bytes) else data
    reader = csv.DictReader(io.StringIO(text, newline=""))
    if not reader.fieldnames or "direction" not in reader.fieldnames:
        raise ValueError("not a zsignal station log CSV (no direction column)")

    def key(direction, ts, txt):
        return (direction, round(ts, 3), txt)

    have = {key("TX", e["ts"], e.get("text", "")) for e in sent}
    have |= {key("RX", e["ts"], e["result"].get("text", "")) for e in received if e.get("ok")}

    new_sent, new_received, skipped, errors = [], [], 0, []
    for n, row in enumerate(reader, start=2):   # line 1 is the header
        try:
            direction = (row.get("direction") or "").strip().upper()
            if direction not in ("TX", "RX"):
                raise ValueError("direction must be TX or RX")
            ts = _ts(row)
            raw = _unprotect(row.get("raw") or "")
            if not raw:
                # No raw column (hand-made file): rebuild it from the fields.
                fields = [_unprotect(row.get(k) or "") for k in ("from", "to", "optional", "structure", "message")]
                buf = io.StringIO()
                csv.writer(buf, lineterminator="").writerow(fields)
                raw = buf.getvalue() if any(fields[:2]) else fields[4]
            if not raw:
                raise ValueError("empty message")
        except (ValueError, TypeError) as e:
            errors.append("line %d: %s" % (n, e))
            continue
        k = key(direction, ts, raw)
        if k in have:
            skipped += 1
            continue
        have.add(k)
        status = (row.get("status") or "").upper().split()
        hexstr = (row.get("hex") or "").strip() or raw.encode("utf-8").hex()
        if direction == "TX":
            try:
                duration = float(row.get("duration_s") or 0)
            except ValueError:
                duration = 0.0
            entry = {"ts": ts, "text": raw, "hex": hexstr, "duration": duration, "imported": True}
            if "NO_DEVICE" in status:
                entry["no_device"] = True
            if "PROMOTED" in status:
                entry["promoted"] = True   # which RX it re-sent isn't in the CSV
            new_sent.append(entry)
        else:
            entry = {"ts": ts, "ok": True, "imported": True,
                     "result": {"text": raw, "hex": hexstr, "corrupted": [],
                                # The CSV has the flag, not which bits.
                                "flagged": "CORRUPTED" in status,
                                "found_end": "TRUNCATED" not in status}}
            if "PROMOTED" in status:
                entry["promoted"] = True
            new_received.append(entry)
    return new_sent, new_received, skipped, errors
