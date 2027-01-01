# Seconds of the film on which nothing but the background stands above the subtitles.
#   python3 tools/empty.py
import subprocess, sys, json, numpy as np, os, glob
from concurrent.futures import ThreadPoolExecutor
film = json.load(open('public/specs/film.json'))['chapters']
W, H = 320, 180
def one(f):
    n = int(os.path.basename(f)[:3])
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps=4,scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(int)[:, 8:152, 8:-8]
    out = []
    for i, p in enumerate(a):
        g = np.abs(np.diff(p, axis=1)); out.append((n*10 + i/4, int((g > 45).sum())))
    return out
files = sorted(f for f in glob.glob('out/film/pieces/???.mp4') if os.path.getmtime(f) > float((sys.argv + ["0"])[1]))
with ThreadPoolExecutor(4) as e: rows = [r for l in e.map(one, files) for r in l]
run = []
def flush():
    if len(run) >= 6:
        t = run[0]; c = [c for c in film if c['at'] <= t][-1]; spec = json.load(open(f"public/specs/{c['id']}.json")); own = t - c['at']; sc = [k for k, s in enumerate(spec['scenes']) if s['at'] - .2 <= own]
        print(f"{c['id']} {own:6.1f} s, scene {sc[-1]+1 if sc else 0}: empty for {len(run)/4:.1f} s")
for t, n in rows:
    if n < 12 and (not run or t - run[-1] < .3): run.append(t)
    else: flush(); run = [t] if n < 12 else []
flush(); print(len(files), 'pieces')
