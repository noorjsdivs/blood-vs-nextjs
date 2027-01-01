# The same small job in several languages

Every program counts the primes below three million, in the same way, and prints 216816. It is used in the video's intro.

It measures one thing: plain calculation. It says nothing about websites, databases or big programs.

Results of 1 January 2027, Apple M4 Pro, ten rounds, the order turned in every round (`results.json`):

| Language | Middle time | Range | Memory |
| --- | --- | --- | --- |
| Blood 0.0.28 | 0.104 s | 0.103 to 0.108 | 1.9 MB |
| Rust 1.100.1 | 0.104 s | 0.103 to 0.113 | 2.0 MB |
| Node 26.12.1 | 0.223 s | 0.209 to 0.244 | 45.9 MB |
| Python 3.14.2 | 5.100 s | 5.059 to 5.125 | 15.2 MB |
| PHP | not measured | PHP is not installed on this Mac | |

Build, then run (about a minute):

    mkdir -p dist
    rustc -O primes.rs -o dist/primes-rust
    (cd blood && blood build --release -o ../dist/primes-blood)
    python3 run.py
