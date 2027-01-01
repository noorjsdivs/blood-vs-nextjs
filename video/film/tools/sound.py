"""The sound of one part, or of the whole film: the voice, and soft music under it. Every note is made here from
sine waves and noise, so nothing in it is borrowed.   python3 video/film/tools/sound.py 00 | film

While code is on the screen there is almost nothing but the voice, because people think then.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import lfilter

RATE, FILM = 48_000, Path(__file__).resolve().parent.parent
what = sys.argv[1]
plan = json.loads((FILM / "public/specs/film.json").read_text())
chapters = plan["chapters"] if what == "film" else [{**c, "at": 0} for c in plan["chapters"] if c["id"] == what]
length = plan["total"] if what == "film" else chapters[0]["total"]
total = int(length * RATE)
random = np.random.default_rng(7)
voice, music = np.zeros(total, np.float32), np.zeros((total, 2), np.float32)


def put(where, wave, at, loud, side=0.0):
    s = int(at * RATE)
    if s < 0 or s >= total: return
    wave = wave[: total - s]
    where[s:s + len(wave), 0] += (wave * loud * np.sqrt((1 - side) / 2)).astype(np.float32)
    where[s:s + len(wave), 1] += (wave * loud * np.sqrt((1 + side) / 2)).astype(np.float32)


pitch = lambda n: 440 * 2 ** ((n - 69) / 12)
times = lambda s: np.arange(int(s * RATE)) / RATE


def edges(n, up, down):
    v = np.ones(n); u, d = int(up * RATE), int(down * RATE)
    v[:u] = np.linspace(0, 1, u); v[-d:] *= np.linspace(1, 0, d)
    return v


def softer(w, above):
    k = np.exp(-2 * np.pi * above / RATE)
    for _ in range(2): w = lfilter([1 - k], [1, -k], w, axis=0)
    return w


BEAT = 60 / 100; BAR = 4 * BEAT
CHORDS, BASS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], [45, 41, 36, 43]


def pad(n):
    t = times(BAR + 1.4)
    return sum(l * np.sin(2 * np.pi * pitch(n + d) * o * t + random.uniform(0, 6)) for d in (-.05, .05) for o, l in ((1, 1), (2, .22), (3, .06))) * edges(len(t), 1, 1.4)


def pluck(n):
    t = times(1.2)
    return (np.sin(2 * np.pi * pitch(n) * t) + .3 * np.sin(4 * np.pi * pitch(n) * t) * np.exp(-t * 7)) * np.exp(-t * 5) * edges(len(t), .005, .1)


def low(n, s):
    t = times(s)
    return (np.sin(2 * np.pi * pitch(n) * t) + .25 * np.sin(4 * np.pi * pitch(n) * t)) * edges(len(t), .012, min(.12, s / 2))


def kick():
    t = times(.45)
    return np.sin(2 * np.pi * np.cumsum(50 * (1 + 2.4 * np.exp(-t * 38))) / RATE) * np.exp(-t * 9) * edges(len(t), .002, .1)


def tick():
    t = times(.08); n = random.standard_normal(len(t))
    return (n - softer(n, 5200)) * np.exp(-t * 75)


def air(s=.9):
    n = int(s * RATE)
    return softer(random.standard_normal(n), 1300) * np.sin(np.linspace(0, np.pi, n)) ** 2


def lift():
    t = times(.5)
    return (np.sin(2 * np.pi * pitch(57) * t) + .5 * np.sin(2 * np.pi * pitch(64) * t)) * np.exp(-t * 9) * edges(len(t), .012, .1)


def pen():
    n = int(.42 * RATE); w = random.standard_normal(n)
    return (softer(w, 6500) - softer(w, 2200)) * np.sin(np.linspace(0, np.pi, n)) ** 1.5


PADS = [[pad(n) for n in c] for c in CHORDS]; PLUCKS = {n: pluck(n) for c in CHORDS for n in (x + o for x in c for o in (12, 24))}
K = kick()
TICK = 100
bed, beat = np.zeros(int(length * TICK) + 1), np.zeros(int(length * TICK) + 1)
effects = np.zeros((total, 2), np.float32)
for c in chapters:
    (folder,) = (FILM.parent / "parts").glob(f"{c['id']}-*")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", folder / "audio.mp3", "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    said = np.frombuffer(raw, np.float32); s = int((c["at"] + c["lead"]) * RATE); said = said[: total - s]
    voice[s:s + len(said)] += said
    spec = json.loads((FILM / f"public/specs/{c['id']}.json").read_text()); at = c["at"]
    for scene in spec["scenes"]:
        here = slice(int((at + scene["at"]) * TICK), int((at + scene["to"]) * TICK))
        calm = scene["kind"] in ("CODE", "CMD")
        bed[here] = .10 if calm else .30
        beat[here] = 1.0 if c["id"] == "00" else 0 if calm else .35
    if c["id"] != "00":
        here = slice(int(at * TICK), int((at + spec["scenes"][0]["at"]) * TICK)); bed[here] = .95; beat[here] = .9
        for when, note in ((.35, 64), (.55, 69), (.75, 76)):
            t = times(2.2); put(effects, np.sin(2 * np.pi * pitch(note) * t) * np.exp(-t * 3.2) * np.minimum(1, t / .006), at + when, .05)
        put(effects, air(), max(0, at - .75), .10)
    # What the pictures do: pages that slide in, cards that step forward, the marker pen, and the mouse.
    heard = FILM / f"public/specs/{c['id']}-noises.json"
    if heard.exists():
        for kind, when in json.loads(heard.read_text()):
            wave, loud, early = {"air": (air(.8), .075, 0), "lift": (lift(), .05, 0), "pen": (pen(), .055, 0), "click": (tick(), .16, 0)}[kind]
            put(effects, wave, at + when - early, loud)
    # A soft breath of air where one whole-screen scene takes the place of another.
    for a, b in zip(spec["scenes"], spec["scenes"][1:]):
        if (a["kind"] in ("CODE", "CMD")) != (b["kind"] in ("CODE", "CMD")): put(effects, air(.7), at + b["at"] - .25, .035)
bed[-int(2.2 * TICK):] = .9
blur = np.hanning(int(1.8 * TICK)); blur /= blur.sum()
smooth = lambda v: np.convolve(np.pad(v, len(blur), mode="edge"), blur, "same")[len(blur):-len(blur)]
bed, beat = smooth(bed), smooth(beat)
for bar in range(int(length / BAR) + 1):
    at, k = bar * BAR, bar % 4
    b = beat[min(len(beat) - 1, int((at + BAR / 2) * TICK))]
    for w in PADS[k]: put(music, w, at, .046, random.uniform(-.4, .4))
    put(music, low(BASS[k], BAR * .98), at, .085 * (1 - b * .6))
    for e in range(8):
        if b > .5: put(music, low(BASS[k] + (12 if e in (3, 6) else 0), BEAT * .42), at + e * BEAT / 2, .075 * b)
    for e, which in enumerate((0, 2, 1, 3, 2, 3, 1, 2)):
        if b > .2 or e % 4 == 0: put(music, PLUCKS[CHORDS[k][which] + (24 if e == 5 else 12)], at + e * BEAT / 2, .045, .45 if e % 2 else -.45)
    if b > .2:
        for q in range(4):
            if b > .5 or q % 2 == 0: put(music, K, at + q * BEAT, .22 * b)
            put(music, tick(), at + (q + .5) * BEAT, .07 * b, .25)
music = softer(music, 7500)
music *= np.interp(np.arange(total) / RATE, np.arange(len(bed)) / TICK, bed)[:, None] * .62
# The music steps back while somebody speaks, and never suddenly.
block = RATE // TICK; n = total // block
level = np.sqrt((voice[: n * block].reshape(n, block) ** 2).mean(1)); talking = np.convolve(np.clip(level / .02, 0, 1), np.hanning(50) / np.hanning(50).sum(), "same")
music *= (1 - .45 * np.interp(np.arange(total) / RATE, np.arange(n) / TICK, np.clip(talking * 1.4, 0, 1)))[:, None]
both = music + effects + voice[:, None]
end = int(1.1 * RATE); both[-end:] *= np.linspace(1, 0, end)[:, None]
place = FILM / "out" / what; place.mkdir(parents=True, exist_ok=True)
raw = place / "raw.flac"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-", raw], input=np.clip(both * .8, -1, 1).astype("<f4").tobytes(), check=True)
report = subprocess.run(["ffmpeg", "-nostats", "-i", raw, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
loud = float(report.rsplit("I:", 1)[1].split("LUFS")[0])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={-13.6 - loud:.2f}dB,alimiter=limit=0.89:level=false", "-c:a", "flac", place / "sound.flac"], check=True)
raw.unlink()
print(f"{what}: {length:.1f} s of sound, {loud:.1f} LUFS brought to -14")
