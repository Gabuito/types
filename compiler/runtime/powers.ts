// Generates runtime/powers.inc: the powers of ten used to read and write f64.
// Usage: node compiler/runtime/powers.ts > compiler/runtime/powers.inc
const [first, last, bits] = [-292, 324, 128n];

const lines: string[] = [];
for (let k = first; k <= last; k++) {
  // 10^k = over / under, multiplied by a power of two until it has 128 bits, and rounded up
  let [over, under] = k < 0 ? [1n, 10n ** BigInt(-k)] : [10n ** BigInt(k), 1n];
  while (over >= under << bits) under <<= 1n;
  while (over < under << (bits - 1n)) over <<= 1n;
  const word = (over + under - 1n) / under;
  if (word >> bits !== 0n) throw new Error(`10^${k} não cabe em 128 bits`);
  const hex = (value: bigint) => `0x${value.toString(16).padStart(16, "0")}`;
  lines.push(`        dq      ${hex(word >> 64n)}, ${hex(word & 0xffffffffffffffffn)}\n`);
}
process.stdout.write(lines.join(""));
