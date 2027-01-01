#!/usr/bin/env python3
"""Repairs one spot of a voiced lesson, from its full-quality recording in the Voice Studio library.

    python3 video/tools/voice-fix.py 17 look 140.2                 shows the sound around a second
    python3 video/tools/voice-fix.py 17 trim 140.2 [224.7 ...]     shortens the silences there
    python3 video/tools/voice-fix.py 19 say 491.2 new.wav          puts a new take of the paragraph there

Cuts only inside silence. Repairs add up: the repaired recording is kept in video/dist/voice until it is deleted.
"""
import array, glob, json, math, os, subprocess, sys

VSTOOL = os.environ.get("VSTOOL", "video/dist/tool/vstool")
RATE = 48000
KEEP = 0.26  # seconds that stay of a silence that was too long


def load(path, *cut):
    raw = subprocess.run(["ffmpeg", "-v", "error", *cut, "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return array.array("h", raw)


def silences(x, least):
    step, out, begin = 480, [], None
    quiet = [max(map(abs, x[i:i + step]), default=0) < 260 for i in range(0, len(x), step)]
    for i, q in enumerate(quiet + [False]):
        if q and begin is None:
            begin = i
        if not q and begin is not None:
            if (i - begin) * step / RATE >= least:
                out.append((begin * step, i * step))
            begin = None
    return out


def level(x):
    loud = [v for v in x[::8] if abs(v) > 400]
    return math.sqrt(sum(v * v for v in loud) / len(loud))


def recording(lesson):
    kept = f"video/dist/voice/{lesson}.wav"
    if not os.path.exists(kept):
        os.makedirs(os.path.dirname(kept), exist_ok=True)
        takes = [p for p in glob.glob(os.path.expanduser("~/Music/Voice Studio/*.vstudio"))
                 if json.load(open(p + "/project.json")).get("title") == f"Blood vs Next.js: {lesson}"]
        newest = max(takes, key=lambda p: os.stat(p).st_birthtime)
        subprocess.run([VSTOOL, "export-project", newest, kept], check=True, capture_output=True)
    return kept


def main(lesson, what, second, *more):
    mp3 = glob.glob(f"video/parts/{lesson}-*")[0] + "/audio.mp3"
    at = float(second)
    if what == "look":
        for t in map(float, (second, *more)):
            x = load(mp3, "-ss", str(t - 1.5), "-t", "3")
            step = RATE // 20
            db = [20 * math.log10(max(1, math.sqrt(sum(v * v for v in x[i:i + step]) / step)) / 32768)
                  for i in range(0, len(x) - step, step)]
            print(f"{lesson} {t:7.1f} ", "".join("#" if v > -30 else "+" if v > -42 else "." for v in db), " silence at mark 30")
        return
    kept = recording(lesson)
    x = load(kept)
    if what == "trim":
        for t in sorted(map(float, (second, *more)), reverse=True):  # from the end, so the times stay right
            a, b = min(silences(x, 0.3), key=lambda gap: abs(gap[0] - t * RATE))
            half = int(KEEP * RATE) // 2
            x = x[:a + half] + x[b - half:]
            print(f"{lesson}: {(b - a) / RATE:.2f}s at {a / RATE:.1f}s is now {KEEP}s")
    else:
        gaps, edge = silences(x, 0.6), RATE // 50
        a = ([(0, 0)] + [g for g in gaps if g[1] < at * RATE - RATE // 2])[-1]  # or the start of the file
        b = [g for g in gaps if g[0] >= at * RATE - RATE // 4][0]
        new = load(more[0])
        ends = silences(new, 0.05)
        first = ends[0][1] if ends and ends[0][0] == 0 else 0
        last = ends[-1][0] if ends and ends[-1][1] >= len(new) - 480 else len(new)
        new, old = new[max(0, first - edge):last + edge], x[a[1]:b[0]]
        gain = level(old) / level(new)
        new = array.array("h", [max(-32000, min(32000, int(v * gain))) for v in new])
        x = x[:max(0, a[1] - edge)] + new + x[b[0] + edge:]
        print(f"{lesson}: {a[1] / RATE:.1f} to {b[0] / RATE:.1f}s replaced, {len(old) / RATE:.1f}s by {len(new) / RATE:.1f}s")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", kept],
                   input=x.tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", kept, "-ac", "1", "-b:a", "256k",
                    "-metadata", f"title=Blood vs Next.js: {lesson}", mp3], check=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
