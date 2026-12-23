// Corpo comum das referências de CRC32C.
type Step = (crc: number, byte: number) => number;

function checksum(data: Uint8Array, step: Step): number {
  let crc = -1;
  for (let i = 0; i < data.length; i++) crc = step(crc, data[i]!);
  return (crc ^ -1) >>> 0;
}

export function report(step: Step): void {
  const digits = Uint8Array.from("123456789", (char) => char.charCodeAt(0));
  const data = new Uint8Array(67108864);
  let state = 1;
  for (let i = 0; i < data.length; i++) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    data[i] = state;
  }
  process.stdout.write(`${checksum(digits, step)}\n${checksum(data, step)}\n`);
}
