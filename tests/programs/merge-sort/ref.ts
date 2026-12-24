function sorted(values: number[]): number[] {
  if (values.length < 2) return values;
  const middle = Math.floor(values.length / 2);
  const left = sorted(values.slice(0, middle));
  const right = sorted(values.slice(middle));
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i]! <= right[j]!) result.push(left[i++]!);
    else result.push(right[j++]!);
  }
  while (i < left.length) result.push(left[i++]!);
  while (j < right.length) result.push(right[j++]!);
  return result;
}

const values: number[] = [];
let seed = 1;
for (let i = 0; i < 1000000; i++) {
  seed = (seed * 48271) % 2147483647;
  values.push(seed);
}
const result = sorted(values);
let ordered = true;
let mix = 0;
for (let i = 0; i < result.length; i++) {
  ordered = ordered && (i === 0 || result[i - 1]! <= result[i]!);
  mix = (mix * 31 + result[i]!) % 1000000007;
}
console.log(`${result.length} números em ordem: ${ordered}`);
console.log(`${result[0]} ${result[Math.floor(result.length / 2)]} ${result[result.length - 1]} ${mix}`);
