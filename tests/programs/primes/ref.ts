function countPrimes(limit: number): number {
  const composite = new Uint8Array(limit + 1);
  let count = 0;
  for (let n = 2; n <= limit; n++) {
    if (composite[n] === 0) {
      count++;
      for (let m = n * n; m <= limit; m += n) composite[m] = 1;
    }
  }
  return count;
}

process.stdout.write(`${countPrimes(100)}\n${countPrimes(20000000)}\n`);
