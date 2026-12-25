"""zsignal-web: a small Flask UI over the zsignal CLI (send / listen / settings)."""

import csv
import os
import queue
import sys
import time

from flask import Flask, Response, jsonify, render_template, request

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from zsignal import cli as zcli  # send_text()
from zsignal import live_listen, protocol

import log_csv
import log_store
import settings_store
import usb_auto

app = Flask(__name__)

settings = settings_store.load()
# Persisted in the data volume so they survive restarts (see log_store.py).
sent_log = log_store.load(log_store.SENT_PATH)
listen_log = log_store.load(log_store.RECEIVED_PATH)
listener = None


def _ptt_kwargs():
    return dict(
        device=settings.get("device") or None,
        ptt_pin=settings.get("ptt_pin"),
        ptt_serial=settings.get("ptt_serial") or None,
        ptt_delay=settings.get("ptt_delay", 0.5),
        ptt_tail_delay=settings.get("ptt_tail_delay", 0.5),
    )


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/settings", methods=["GET", "POST"])
def api_settings():
    global settings
    if request.method == "POST":
        incoming = request.get_json(force=True) or {}
        settings.update({k: v.strip() if isinstance(v, str) else v for k, v in incoming.items()})
        settings_store.save(settings)
    return jsonify(settings)


def _apply_detected(found):
    """Store a detected device and serial port; returns True if they changed."""
    if not found["ok"]:
        return False
    new = {"device": found["device"], "ptt_serial": found["ptt_serial"]}
    if all(settings.get(k) == v for k, v in new.items()):
        return False
    settings.update(new)
    settings_store.save(settings)
    return True


@app.route("/api/usb-auto", methods=["POST"])
def api_usb_auto():
    """Turn USB Auto on/off. Turning it on detects the device right away."""
    body = request.get_json(force=True) or {}
    settings["usb_auto"] = bool(body.get("on"))
    settings_store.save(settings)
    found = usb_auto.detect() if settings["usb_auto"] else None
    if found:
        _apply_detected(found)
    return jsonify({"settings": settings, "detect": found})


@app.route("/api/send", methods=["POST"])
def api_send():
    body = request.get_json(force=True) or {}
    text = body.get("text", "")
    if not text:
        return jsonify({"error": "empty message"}), 400
    no_device = False
    if settings.get("usb_auto"):
        # Re-detect every time: a replug can move the card or reset the mixer.
        found = usb_auto.detect()
        no_device = not found["ok"]
        _apply_detected(found)
    if no_device:
        # Nothing to transmit through: log it, flagged, instead of failing.
        payload, duration = protocol.text_to_bytes(text), 0.0
    else:
        try:
            payload, duration = zcli.send_text(text, **_ptt_kwargs())
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    entry = {"ts": time.time(), "text": text,
             "hex": protocol.bytes_to_hex(payload), "duration": duration}
    if no_device:
        entry["no_device"] = True
    # Overwatch Promote: the timestamp of the received message this re-sends,
    # so the UI can mark it promoted (and not offer to promote it twice).
    if body.get("promoted_of") is not None:
        entry["promoted_of"] = body["promoted_of"]
    sent_log.append(entry)
    log_store.append(log_store.SENT_PATH, entry)
    return jsonify(entry)


@app.route("/api/sent-log")
def api_sent_log():
    return jsonify(sent_log)


@app.route("/api/log/export.csv")
def api_log_export():
    """The whole station log (every entry on disk, not just the ones loaded)
    as CSV, named station_YYYYMMDD_hhmmss.csv in UTC."""
    body = log_csv.export_csv(log_store.load(log_store.SENT_PATH, limit=None),
                              log_store.load(log_store.RECEIVED_PATH, limit=None))
    name = time.strftime("station_%Y%m%d_%H%M%S.csv", time.gmtime())
    return Response(body, mimetype="text/csv; charset=utf-8",
                    headers={"Content-Disposition": 'attachment; filename="%s"' % name})


@app.route("/api/log/import", methods=["POST"])
def api_log_import():
    """Merge an exported CSV back into the logs; rows already present are skipped."""
    f = request.files.get("file")
    if f is None:
        return jsonify({"error": "no file"}), 400
    try:
        new_sent, new_received, skipped, errors = log_csv.import_csv(
            f.read(), log_store.load(log_store.SENT_PATH, limit=None),
            log_store.load(log_store.RECEIVED_PATH, limit=None))
    except (ValueError, UnicodeDecodeError, csv.Error) as e:
        return jsonify({"error": str(e)}), 400
    for entry in new_sent:
        sent_log.append(entry)
        log_store.append(log_store.SENT_PATH, entry)
    for entry in new_received:
        listen_log.append(entry)
        log_store.append(log_store.RECEIVED_PATH, entry)
    return jsonify({"added": len(new_sent) + len(new_received), "skipped": skipped,
                    "errors": errors})


@app.route("/api/log/clear", methods=["POST"])
def api_log_clear():
    """Delete every sent and received message, in memory and on disk."""
    if listener is not None:
        while True:   # drop decodes not yet collected, or they'd reappear
            try:
                listener.events.get_nowait()
            except queue.Empty:
                break
    removed = len(sent_log) + len(listen_log)
    sent_log.clear()
    listen_log.clear()
    log_store.clear(log_store.SENT_PATH)
    log_store.clear(log_store.RECEIVED_PATH)
    return jsonify({"removed": removed})


def _listener_restart():
    """Run by the listener before it restarts capture after the sound card went
    away. A replug resets the Digirig's mixer (Mic Capture 35, AGC on) and can
    move the card, so with USB Auto on, detect again -- which also reapplies
    the mixer -- and record from whatever was found."""
    if settings.get("usb_auto"):
        _apply_detected(usb_auto.detect())
    return settings.get("device") or None


@app.route("/api/listen/start", methods=["POST"])
def api_listen_start():
    global listener
    if listener is not None:
        return jsonify({"error": "already listening"}), 400
    try:
        listener = live_listen.LiveListener(device=settings.get("device") or None,
                                            on_restart=_listener_restart)
        listener.start()
    except Exception as e:
        listener = None
        return jsonify({"error": str(e)}), 500
    return jsonify({"status": "listening"})


@app.route("/api/listen/status")
def api_listen_status():
    return jsonify({"listening": listener is not None,
                    # False while the sound card is gone and capture is retrying.
                    "capturing": listener is not None and listener.capturing,
                    "restarts": listener.restarts if listener is not None else 0})


@app.route("/api/listen/stop", methods=["POST"])
def api_listen_stop():
    global listener
    if listener is not None:
        listener.stop()
        listener = None
    return jsonify({"status": "stopped"})


@app.route("/api/listen/log")
def api_listen_log():
    if listener is not None:
        while True:
            try:
                event = listener.events.get_nowait()
            except queue.Empty:
                break
            if event.get("ok"):
                event["result"].pop("bytes", None)  # not JSON-serializable; hex carries the same data
            listen_log.append(event)
            log_store.append(log_store.RECEIVED_PATH, event)
    return jsonify(listen_log)


@app.route("/api/listen/levels")
def api_listen_levels():
    """Current noise floor and peak chunk RMS (0..1 full scale) since the last call."""
    if listener is None:
        return jsonify({"error": "not listening"}), 400
    peak = listener.peak_level
    listener.peak_level = 0.0
    return jsonify({"noise_floor": listener.noise_floor, "peak": peak})


if __name__ == "__main__":
    # Local-only by default. ZSIGNAL_WEB_HOST=0.0.0.0 exposes it on the LAN; the
    # Werkzeug debugger allows remote code execution, so debug stays off then.
    host = os.environ.get("ZSIGNAL_WEB_HOST", "127.0.0.1")
    port = int(os.environ.get("ZSIGNAL_WEB_PORT", "5055"))
    app.run(host=host, port=port, debug=host in ("127.0.0.1", "localhost"))
