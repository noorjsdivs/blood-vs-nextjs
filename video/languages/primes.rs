fn is_prime(n: u64) -> bool {
    if n % 2 == 0 { return n == 2 }
    let mut d: u64 = 3;
    while d * d <= n {
        if n % d == 0 { return false }
        d += 2;
    }
    true
}

fn main() {
    let mut count: u64 = 0;
    for n in 2..3_000_000u64 {
        if is_prime(n) { count += 1 }
    }
    println!("{count}");
}
