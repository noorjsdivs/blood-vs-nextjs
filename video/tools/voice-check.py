#!/usr/bin/env python3
"""Listens to a finished audio.mp3 and compares it with its script.

    python3 video/tools/voice-check.py video/parts/00-intro/audio.mp3 [audio.md]

It reports three things: words of the script that were not heard, silences inside a sentence, and the loudness.
The recogniser runs on this Mac. It mishears some names, so a missing word is a place to listen to, not proof.
"""
import difflib, json, os, re, subprocess, sys

VSTOOL = os.environ.get("VSTOOL", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../dist/tool/vstool"))
INSIDE = 0.30  # seconds of silence that a listener notices in the middle of a sentence
COMMA = 0.45   # a breath after a comma may be longer


def run(*args):
    return subprocess.run(args, capture_output=True, text=True)


NUMBERS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen " \
          "eighteen nineteen".split()
SAME = {n: str(i) for i, n in enumerate(NUMBERS)} | {
    "twenty": "20", "thirty": "30", "forty": "40", "fifty": "50", "sixty": "60", "seventy": "70", "eighty": "80",
    "ninety": "90", "first": "1st", "second": "2nd", "third": "3rd", "queue": "cue", "ok": "okay"}

SPOKEN_NUMBER = re.compile(r"\b(" + "|".join(k for k in SAME if k not in ("queue", "ok")) + r"|hundreds?|thousands?|millions?)\b")


def norm(text):
    """Numbers and names are written differently by the recogniser: compare the letters, not the spelling."""
    word = re.sub(r"[^a-z0-9]", "", text.lower())
    return SAME.get(word, word)


def main(audio, script):
    pieces = [json.loads(l) for l in run(VSTOOL, "chunks", script).stdout.splitlines() if l.startswith("{")]
    speech = " ".join(p["text"] for p in pieces if "text" in p)
    words = speech.split()

    heard = []
    for line in run(VSTOOL, "transcribe", audio, "en-US").stdout.splitlines():
        m = re.match(r"\s*([\d.]+)–\s*([\d.]+) (.+?)(  \[filler\])?(  ¶)?$", line)
        if m:
            heard.append((float(m[1]), float(m[2]), m[3]))

    log = run("ffmpeg", "-hide_banner", "-nostats", "-i", audio, "-af",
              "silencedetect=noise=-42dB:d=0.1,ebur128=peak=true", "-f", "null", "-").stderr
    silences = [(float(e) - float(d), float(e)) for e, d in
                re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]
    length = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log)
    seconds = int(length[1]) * 3600 + int(length[2]) * 60 + float(length[3])
    loud = re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]
    peak = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1]

    a, b = [norm(w) for w in words], [norm(h[2]) for h in heard]
    match = difflib.SequenceMatcher(None, a, b, autojunk=False)
    at = {}  # script word -> heard word
    missing, joined = [], 0
    for op, i1, i2, j1, j2 in match.get_opcodes():
        if op == "equal":
            at.update({i1 + k: j1 + k for k in range(i2 - i1)})
            joined += i2 - i1
        elif op != "insert" or j2 - j1 > 2:
            said, got = "".join(a[i1:i2]), "".join(b[j1:j2])
            if said == got:  # "Type Script" heard as "TypeScript"
                joined += i2 - i1
                at[i1], at[i2 - 1] = j1, j2 - 1
            elif not (re.search(r"\d", got) and SPOKEN_NUMBER.search(" ".join(words[i1:i2]).lower())):
                missing.append((heard[min(j1, len(heard) - 1)][0], " ".join(words[i1:i2]),
                                " ".join(h[2] for h in heard[j1:j2]), i1))

    inside = []
    back = {j: i for i, j in at.items()}
    for start, end in silences:
        if end - start < 0.25 or start < 0.3 or end > seconds - 0.3:
            continue
        middle = (start + end) / 2
        j = max((k for k, h in enumerate(heard) if (h[0] + h[1]) / 2 < middle), default=None)
        if j is None:
            continue
        i = back.get(j)
        if i is None and j + 1 in back:
            i = back[j + 1] - 1
        if i is None:
            continue
        # The recogniser often starts a short word after a stop ("And", "with") too early, with the silence inside it.
        # When the words before it have no silence of their own, this one belongs to that stop.
        if i and re.search(r"[.?!:,;]$", words[i - 1]) and not any(
                heard[j][0] - 0.5 < s < start - 0.05 for s, _ in silences):
            i -= 1
        if re.search(r"[.?!:]$", words[i]):
            continue
        limit = COMMA if words[i].endswith((",", ";")) else INSIDE
        if end - start >= limit:
            inside.append((start, end - start, " ".join(words[max(0, i - 3):i + 1]) + " || " + " ".join(words[i + 1:i + 4])))

    gaps = [e - s for s, e in silences if s > 0.3 and e < seconds - 0.3]
    print(f"{audio}: {int(seconds // 60)}:{seconds % 60:04.1f} · {len(words)} script words · "
          f"{100 * joined / len(words):.1f}% heard as written · {len(inside)} pauses inside a sentence · "
          f"longest silence {max(gaps, default=0):.2f}s · {loud} LUFS, peak {peak} dBFS")
    for t, d, where in inside:
        print(f"  PAUSE {int(t // 60)}:{t % 60:04.1f} {d:.2f}s  {where}")
    for t, said, got, _ in missing:
        print(f"  WORDS {int(t // 60)}:{t % 60:04.1f}  “{said}” heard as “{got}”")


if __name__ == "__main__":
    path = sys.argv[1]
    main(path, sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(path), "audio.md"))
