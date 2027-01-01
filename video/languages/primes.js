function isPrime(n) {
  if (n % 2 === 0) return n === 2;
  let d = 3;
  while (d * d <= n) {
    if (n % d === 0) return false;
    d += 2;
  }
  return true;
}

let count = 0;
for (let n = 2; n < 3_000_000; n++) {
  if (isPrime(n)) count++;
}
console.log(count);
