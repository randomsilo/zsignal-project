"""USB Auto: find the Digirig (or another USB sound card + USB serial PTT)
and set its mixer to the levels in SETUP.md.

Works from inside the Docker container, where /proc/asound is hidden, by
asking ALSA itself (`aplay -l`, `amixer`) instead of reading /proc.
"""

import glob
import os
import re
import subprocess

# Same levels as SETUP.md / wsl-attach.sh. A fresh USB attach resets the
# Digirig to AGC on / mic 20 / speaker 27, so these are re-applied each time.
MIXER = [
    ("Auto Gain Control", "off"),
    ("Mic Capture Volume", "12"),        # 0 dB
    ("Speaker Playback Volume", "14"),   # -23 dB
]

_CARD_RE = re.compile(r"^card (\d+): (\S+) \[([^\]]*)\], device (\d+):")


def _run(args):
    try:
        return subprocess.run(args, capture_output=True, text=True, timeout=5)
    except (OSError, subprocess.TimeoutExpired):
        return None


def find_audio():
    """ALSA card id of the USB sound card to play through, or None.

    Prefers the Digirig's C-Media card (id "Device", "USB Audio Device"),
    then any other card that calls itself USB audio. The card's playback
    node must exist in /dev/snd: Docker only passes in the nodes that were
    there when the container started, so a card attached later isn't usable
    until the container restarts.
    """
    r = _run(["aplay", "-l"])
    if r is None or r.returncode != 0:
        return None
    cards = []
    for line in r.stdout.splitlines():
        m = _CARD_RE.match(line)
        if not m:
            continue
        num, cid, desc, dev = m.groups()
        if dev != "0" or not os.path.exists("/dev/snd/pcmC%sD0p" % num):
            continue
        if cid == "Device" or "USB Audio Device" in desc:
            cards.insert(0, cid)
        elif "USB" in desc.upper():
            cards.append(cid)
    return cards[0] if cards else None


def find_serial():
    """Serial port for PTT (RTS), or None. Prefers a CP210x by stable id."""
    for pattern in ("/dev/serial/by-id/*CP210*", "/dev/serial/by-id/*",
                    "/dev/ttyUSB*", "/dev/ttyACM*"):
        found = sorted(glob.glob(pattern))
        if found:
            return found[0]
    return None


def set_mixer(card):
    """Apply MIXER to the card; returns the names of controls that were set.

    Controls the card doesn't have are skipped, so a non-Digirig card still
    gets whatever levels apply to it.
    """
    r = _run(["amixer", "-c", card, "controls"])
    have = r.stdout if r is not None and r.returncode == 0 else ""
    done = []
    for name, value in MIXER:
        if "name='%s'" % name not in have:
            continue
        r = _run(["amixer", "-c", card, "cset", "name=%s" % name, value])
        if r is not None and r.returncode == 0:
            done.append("%s=%s" % (name, value))
    return done


def detect(apply_mixer=True):
    """Find the USB audio card and PTT serial port.

    Returns {"ok", "device", "ptt_serial", "mixer", "missing"}. ok is False
    when either half is missing (both are needed to transmit); "missing"
    lists which ("audio", "serial").
    """
    card = find_audio()
    serial = find_serial()
    missing = [n for n, v in (("audio", card), ("serial", serial)) if not v]
    return {
        "ok": not missing,
        "device": "plughw:CARD=%s,DEV=0" % card if card else None,
        "ptt_serial": serial,
        "mixer": set_mixer(card) if card and apply_mixer else [],
        "missing": missing,
    }
