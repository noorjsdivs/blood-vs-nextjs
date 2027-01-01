"""The same job in several languages: count the primes below three million.
Run: python3 run.py   (build first, see README.md). Ten rounds, the order turns in every round."""
import json, os, platform, shutil, statistics, subprocess, time

JOBS = {
    "Blood": ["dist/primes-blood"],
    "Rust": ["dist/primes-rust"],
    "Node": ["node", "primes.js"],
    "PHP": ["php", "-d", "opcache.enable_cli=0", "primes.php"],
    "PHP with JIT": ["php", "-d", "opcache.enable_cli=1", "-d", "opcache.jit=tracing",
                     "-d", "opcache.jit_buffer_size=64M", "primes.php"],
    "Python": ["python3", "primes.py"],
}
ROUNDS = 10
os.chdir(os.path.dirname(os.path.abspath(__file__)))
jobs = {k: v for k, v in JOBS.items() if shutil.which(v[0])}
print("Left out, not installed:", [k for k in JOBS if k not in jobs] or "nothing")
load = os.getloadavg()
seconds, memory = {k: [] for k in jobs}, {k: [] for k in jobs}
names = list(jobs)
for name in names:  # one run that doesn't count
    subprocess.run(jobs[name], check=True, capture_output=True)
for r in range(ROUNDS):
    for name in names[r % len(names):] + names[:r % len(names)]:
        start = time.perf_counter()
        p = subprocess.Popen(jobs[name], stdout=subprocess.PIPE)
        out = p.stdout.read()
        _, status, use = os.wait4(p.pid, 0)
        took = time.perf_counter() - start
        p.returncode = status
        assert status == 0 and out.strip() == b"216816", (name, status, out)
        seconds[name].append(took)
        memory[name].append(use.ru_maxrss / 1e6)
rows = {n: {"median_s": statistics.median(seconds[n]), "min_s": min(seconds[n]), "max_s": max(seconds[n]),
            "memory_mb": statistics.median(memory[n])} for n in names}
for n, x in rows.items():
    print(f"{n:13} {x['median_s']:.3f} s  ({x['min_s']:.3f} to {x['max_s']:.3f})  {x['memory_mb']:.1f} MB")
json.dump({"date": time.strftime("%Y-%m-%d %H:%M"), "machine": platform.platform(), "load_before": load,
           "rounds": ROUNDS, "results": rows, "all_seconds": seconds}, open("results.json", "w"), indent=2)
