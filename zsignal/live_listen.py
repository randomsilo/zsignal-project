"""Continuous listen: capture audio, segment on silence gaps, decode each segment.

Unlike decoder.decode_samples() (one WAV file, one decode), this segments a
live audio stream into discrete transmissions separated by a gap of silence,
decoding each as it completes. Used by zsignal-web's Listen tab.
"""

import array
import collections
import os
import queue
import threading
import time

from . import audio as audio_mod
from .decoder import decode_samples, DecodeError

GAP_SECONDS = 1.0
NOISE_PROBE_SECONDS = 0.5
SIGNAL_RATIO = 4.0  # a chunk counts as "signal" once RMS exceeds noise_floor * this
CHUNK_MS = 100
# The noise floor keeps tracking quiet chunks after calibration, so a bad
# initial probe (e.g. a sound-card pop at boot) corrects itself in seconds.
NOISE_TRACK_WEIGHT = 0.05
# A "segment" longer than this means the noise floor is wrong (too low) --
# decode what we have and recalibrate rather than buffer forever.
MAX_SEGMENT_SECONDS = 30.0
# Inside a segment, a chunk below this fraction of the segment's peak RMS counts as quiet.
END_RATIO = 0.25
# Quiet audio kept in front of each segment. decoder.find_onset() measures its
# noise floor from the first 300 ms, so a segment that starts mid-signal never
# finds the preamble.
PREROLL_SECONDS = 0.5
# If set, every segment is also written here as a WAV for offline analysis.
DUMP_DIR = os.environ.get("ZSIGNAL_DUMP_DIR")
# When arecord exits on its own (the USB sound card was unplugged or dropped
# off the bus), wait this long and start it again, until stop() is called.
# While the card is missing arecord fails at once, so this is also the retry
# rate until it comes back.
RESTART_DELAY_SECONDS = 1.0


def _pcm16_bytes_to_floats(raw):
    a = array.array("h")
    a.frombytes(raw)
    return audio_mod.pcm16_to_floats(a)


def _rms(samples):
    if not samples:
        return 0.0
    return (sum(s * s for s in samples) / len(samples)) ** 0.5


class LiveListener:
    """Runs a background thread that segments incoming audio on silence gaps
    and decodes each segment, pushing results onto a thread-safe queue.
    """

    def __init__(self, device=None, sample_rate=audio_mod.SAMPLE_RATE, chord_ms=30,
                 gap_seconds=GAP_SECONDS, chunk_ms=CHUNK_MS, on_restart=None):
        """on_restart: optional callable run before each automatic restart of
        arecord (after the sound card went away). It may return a new ALSA
        device name to record from, or None to keep the current one.
        """
        self.device = device
        self.sample_rate = sample_rate
        self.chord_ms = chord_ms
        self.gap_seconds = gap_seconds
        self.chunk_ms = chunk_ms
        self.on_restart = on_restart
        self.events = queue.Queue()
        # Live diagnostics, readable from other threads: current noise floor and
        # the loudest chunk RMS since the caller last reset peak_level.
        self.noise_floor = None
        self.peak_level = 0.0
        # False while the capture is down and waiting for the card to return.
        self.capturing = False
        self.restarts = 0
        self._down_since = None
        self._proc = None
        self._proc_lock = threading.Lock()
        self._thread = None
        self._stop = threading.Event()

    def start(self):
        self._stop.clear()
        self._proc = audio_mod.record_stream(device=self.device, sample_rate=self.sample_rate)
        self.capturing = True
        self._thread = threading.Thread(target=self._supervise, daemon=True)
        self._thread.start()

    def stop(self):
        self._stop.set()
        with self._proc_lock:
            if self._proc is not None:
                self._proc.terminate()
        if self._thread is not None:
            self._thread.join(timeout=2)

    def _supervise(self):
        """Run capture sessions back to back: whenever arecord exits without
        stop() having been called, start a new one."""
        while True:
            self._run()
            with self._proc_lock:
                proc, self._proc = self._proc, None
            if proc is not None:
                proc.kill()
                proc.wait()
            if self._stop.is_set():
                return
            if self._down_since is None:
                self.capturing = False
                self._down_since = time.time()
                print("zsignal listen: capture stopped (sound card gone?); "
                      "retrying every %gs" % RESTART_DELAY_SECONDS, flush=True)
            if self._stop.wait(RESTART_DELAY_SECONDS):
                return
            if self.on_restart is not None:
                try:
                    device = self.on_restart()
                    if device:
                        self.device = device
                except Exception as e:  # a failed hook must not end listening
                    print("zsignal listen: on_restart failed: %s" % e, flush=True)
            proc = audio_mod.record_stream(device=self.device, sample_rate=self.sample_rate)
            with self._proc_lock:
                if self._stop.is_set():
                    proc.kill()
                    proc.wait()
                    return
                self._proc = proc
            # arecord exits at once if the card is still missing; _run marks
            # recovery only once it actually delivers audio.

    def _recovered(self):
        if self._down_since is not None:
            self.restarts += 1
            print("zsignal listen: capture restarted after %.0fs"
                  % (time.time() - self._down_since), flush=True)
            self._down_since = None
            self.capturing = True

    def _run(self):
        chunk_samples = int(self.sample_rate * self.chunk_ms / 1000.0)
        bytes_per_chunk = chunk_samples * 2  # mono 16-bit
        noise_probe_chunks = max(1, int(NOISE_PROBE_SECONDS * 1000 / self.chunk_ms))
        gap_chunks_needed = max(1, int(self.gap_seconds * 1000 / self.chunk_ms))
        preroll = collections.deque(maxlen=max(1, int(PREROLL_SECONDS * 1000 / self.chunk_ms)))

        segment = []
        segment_peak = 0.0
        silence_run = 0
        gap_levels = []
        noise_floor = None
        calibration = []

        stdout = self._proc.stdout
        try:
            while not self._stop.is_set():
                raw = stdout.read(bytes_per_chunk)
                if not raw or len(raw) < 2:
                    break
                self._recovered()
                floats = _pcm16_bytes_to_floats(raw)
                level = _rms(floats)
                self.noise_floor = noise_floor
                self.peak_level = max(self.peak_level, level)

                if noise_floor is None:
                    calibration.append(level)
                    if len(calibration) >= noise_probe_chunks:
                        noise_floor = sorted(calibration)[len(calibration) // 2]
                    continue

                threshold = max(noise_floor * SIGNAL_RATIO, 1e-6)
                if segment:
                    # Hysteresis: a transmission is over once the level falls well
                    # below its own peak, even if the background afterwards is
                    # louder than the floor we started with (e.g. a sound card's
                    # output stage hissing once it has been woken by playback).
                    threshold = max(threshold, segment_peak * END_RATIO)
                is_signal = level > threshold

                if is_signal:
                    if not segment:
                        for quiet in preroll:
                            segment.extend(quiet)
                        preroll.clear()
                        segment_peak = 0.0
                    segment.extend(floats)
                    segment_peak = max(segment_peak, level)
                    silence_run = 0
                    gap_levels = []
                    if len(segment) > MAX_SEGMENT_SECONDS * self.sample_rate:
                        self._finish_segment(segment)
                        segment = []
                        noise_floor = None
                        calibration = []
                elif segment:
                    segment.extend(floats)  # keep trailing silence as decode margin
                    silence_run += 1
                    gap_levels.append(level)
                    if silence_run >= gap_chunks_needed:
                        self._finish_segment(segment)
                        segment = []
                        silence_run = 0
                        # Re-baseline on the quiet that followed this transmission.
                        noise_floor = sorted(gap_levels)[len(gap_levels) // 2]
                        gap_levels = []
                else:
                    preroll.append(floats)  # no transmission yet -- keep only the recent pre-roll
                    noise_floor += (level - noise_floor) * NOISE_TRACK_WEIGHT
        finally:
            if segment:
                self._finish_segment(segment)

    def _finish_segment(self, segment):
        if DUMP_DIR:
            os.makedirs(DUMP_DIR, exist_ok=True)
            audio_mod.write_wav(os.path.join(DUMP_DIR, "segment-%d.wav" % time.time()),
                                segment, self.sample_rate)
        try:
            result = decode_samples(segment, self.sample_rate, chord_ms=self.chord_ms)
            self.events.put({"ok": True, "result": result, "ts": time.time()})
        except DecodeError as e:
            self.events.put({"ok": False, "error": str(e), "ts": time.time()})
