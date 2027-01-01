const n = 1000;
const a = new Float32Array(n * n);
const b = new Float32Array(n * n);
const c = new Float32Array(n * n);
const single = Math.fround;

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    a[i * n + j] = (i + j + 1) / 7;
    b[i * n + j] = (i - 2 * j) / 3;
  }
}

for (let i = 0; i < n; i++) {
  for (let k = 0; k < n; k++) {
    const factor = a[i * n + k]!;
    for (let j = 0; j < n; j++) c[i * n + j] = c[i * n + j]! + single(factor * b[k * n + j]!);
  }
}

let trace = 0;
let total = 0;
for (let i = 0; i < n; i++) {
  trace = single(trace + c[i * n + i]!);
  for (let j = 0; j < n; j++) total += c[i * n + j]!;
}

// Shows the bits of each value, to compare down to the last one.
const singles = new Uint32Array(Float32Array.of(c[0]!, c[n * n - 1]!, trace).buffer);
process.stdout.write(`${singles.join("\n")}\n${new BigUint64Array(Float64Array.of(total).buffer)[0]}\n`);
