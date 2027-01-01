#!/usr/bin/env python3
"""Finds out when every word of a part is said.

    python3 video/film/tools/timing.py 00 01 ...      writes video/film/data/voice-00.json

A speech recogniser on this Mac listens to audio.mp3. Its words are lined up with the script, and a word that it
misheard gets its time from the words beside it.
"""
import difflib, importlib.util, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

FILM = Path(__file__).resolve().parent.parent
VIDEO = FILM.parent
TOOL = VIDEO / "dist/tool/vstool"
spec = importlib.util.spec_from_file_location("check", VIDEO / "tools/voice-check.py")
check = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check)


def main(number):
    part = next((VIDEO / "parts").glob(f"{number}-*"))
    audio = part / "audio.mp3"
    narration = re.search(r"```text\n([\s\S]*?)\n```", (part / "audio.md").read_text())[1]
    paragraphs = [re.sub(r"\[[^\]]*\]", "", text).split() for text in re.split(r"\n\s*\n", narration)]
    script = [word for words in paragraphs for word in words]
    heard = []
    for line in subprocess.run([TOOL, "transcribe", audio, "en-US"], capture_output=True, text=True, check=True).stdout.splitlines():
        m = re.match(r"\s*([\d.]+)–\s*([\d.]+) (.+?)(  \[filler\])?(  ¶)?$", line)
        if m:
            heard.append((float(m[1]), float(m[2]), check.norm(m[3])))
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", audio, "-af", "silencedetect=noise=-42dB:d=0.25", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    quiet = [(float(e) - float(d), float(e)) for e, d in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]
    length = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio],
                                  capture_output=True, text=True).stdout)
    starts, ends = [None] * len(script), [None] * len(script)
    match = difflib.SequenceMatcher(None, [check.norm(w) for w in script], [w for *_, w in heard], autojunk=False)
    for i, j, size in match.get_matching_blocks():
        for k in range(size):
            starts[i + k], ends[i + k] = heard[j + k][:2]
    # What differs is often only written differently, "one hundred and forty" and "140": it has the same place in time.
    for op, i1, i2, j1, j2 in match.get_opcodes():
        if op == "replace":
            left, right = heard[j1][0], heard[j2 - 1][1]
            sizes, said = [2 + len(w) for w in script[i1:i2]], 0
            for k, size in zip(range(i1, i2), sizes):
                starts[k] = left + (right - left) * said / sum(sizes)
                said += size
                ends[k] = left + (right - left) * said / sum(sizes)
    known = [k for k, at in enumerate(starts) if at is not None]
    for before, after in zip([-1, *known], [*known, len(script)]):
        gap = range(before + 1, after)
        if gap:
            left, right = ends[before] if before >= 0 else 0.0, starts[after] if after < len(script) else length
            for n, k in enumerate(gap):
                starts[k] = left + (right - left) * n / len(gap)
                ends[k] = left + (right - left) * (n + 1) / len(gap)
    # The recogniser often starts a word inside the silence before it, and ends one in the silence after it.
    for k in range(len(script)):
        for a, b in quiet:
            if a - 0.05 <= starts[k] < b - 0.02 and ends[k] > b:
                starts[k] = b
            if starts[k] < a < ends[k] <= b + 0.05:
                ends[k] = a
    out, place = [], 0
    for words in paragraphs:
        here = range(place, place + len(words))
        out.append({"at": round(starts[here[0]], 2), "end": round(ends[here[-1]], 2),
                    "words": [[script[k], round(starts[k], 2), round(ends[k], 2)] for k in here]})
        place += len(words)
    (FILM / "data").mkdir(exist_ok=True)
    (FILM / f"data/voice-{number}.json").write_text(json.dumps({"length": round(length, 3), "paragraphs": out}, ensure_ascii=False))
    print(f"{number}: {len(out)} paragraphs, {len(known)} of {len(script)} words placed, {length:.1f} s")


with ThreadPoolExecutor(4) as pool:
    list(pool.map(main, sys.argv[1:] or [p.name[:2] for p in sorted((VIDEO / "parts").iterdir()) if p.is_dir()]))
