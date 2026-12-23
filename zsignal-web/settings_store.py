"""Tiny JSON-backed settings persistence for zsignal-web."""

import json
import os

DATA_DIR = os.environ.get("ZSIGNAL_WEB_DATA_DIR", os.path.dirname(__file__))
PATH = os.path.join(DATA_DIR, "settings.json")

# Keys from removed features, dropped from settings.json on the next save.
OBSOLETE = ("volleyball_station", "station_sender", "station_receiver")

DEFAULTS = {
    # Match the CLI defaults (zsignal/cli.py AUDIO_DEVICE): the Digirig's USB
    # sound card, and its serial port as the host names it (the container mounts the host's /dev). An empty
    # device makes aplay use ALSA "default", which is card 0 -- on the
    # Chromebook that has no playback PCM, so sends fail.
    "device": "plughw:CARD=Device,DEV=0",
    "ptt_serial": "/dev/ttyUSB0",
    "ptt_pin": None,
    "ptt_delay": 0.5,
    "ptt_tail_delay": 0.5,
    # Station screen fields, remembered between visits (see the wire format
    # in zsignal-web/README.md): From, To, Optional, Structure.
    "station_from": "",
    "station_to": "",
    "station_optional": "",
    "station_structure": "",
    # This station is the neighborhood's Overwatch (net control): shows the
    # Promote button on received messages.
    "overwatch": False,
    # USB Auto: before each transmit, find the USB sound card and PTT serial
    # port and set the mixer (usb_auto.py). With no device, the message is
    # logged as NO DEVICE instead of the send failing.
    "usb_auto": False,
}


def load():
    if os.path.exists(PATH):
        with open(PATH) as f:
            data = json.load(f)
        merged = dict(DEFAULTS)
        merged.update(data)
        # Carry the old Sender/Receiver over to From/To once.
        if not merged["station_from"] and data.get("station_sender"):
            merged["station_from"] = data["station_sender"]
        if not merged["station_to"] and data.get("station_receiver"):
            merged["station_to"] = data["station_receiver"]
        for k in OBSOLETE:
            merged.pop(k, None)
        return merged
    return dict(DEFAULTS)


def save(settings):
    with open(PATH, "w") as f:
        json.dump(settings, f, indent=2)
