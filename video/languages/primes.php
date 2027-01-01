<?php
function is_prime(int $n): bool {
    if ($n % 2 === 0) return $n === 2;
    $d = 3;
    while ($d * $d <= $n) {
        if ($n % $d === 0) return false;
        $d += 2;
    }
    return true;
}

$count = 0;
for ($n = 2; $n < 3_000_000; $n++) {
    if (is_prime($n)) $count++;
}
echo $count, "\n";
