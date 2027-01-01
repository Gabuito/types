// Node does not give access to the crc32 instruction. This reference uses a table, a
// third algorithm that has to reach the same result.
import { report } from "../../support/crc32c.ts";

const table = Int32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? (value >>> 1) ^ 0x82f63b78 : value >>> 1;
  }
  return value;
});

report((crc, byte) => table[(crc ^ byte) & 0xff]! ^ (crc >>> 8));
