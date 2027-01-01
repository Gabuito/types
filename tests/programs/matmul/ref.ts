const n = 300;
const a = new Float64Array(n * n);
const b = new Float64Array(n * n);
const c = new Float64Array(n * n);

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    a[i * n + j] = (i + j + 1) / 7;
    b[i * n + j] = (i - 2 * j) / 3;
  }
}

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    let sum = 0;
    for (let k = 0; k < n; k++) sum += a[i * n + k]! * b[k * n + j]!;
    c[i * n + j] = sum;
  }
}

let trace = 0;
let total = 0;
for (let i = 0; i < n; i++) {
  trace += c[i * n + i]!;
  for (let j = 0; j < n; j++) total += c[i * n + j]! / 11;
}

// Shows the 64 bits of each value, to compare down to the last one.
const bits = new BigUint64Array(Float64Array.of(c[0]!, c[n * n - 1]!, trace, total).buffer);
process.stdout.write(`${bits.join("\n")}\n`);
