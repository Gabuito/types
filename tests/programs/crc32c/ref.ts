import { report } from "../../support/crc32c.ts";

report((crc, byte) => {
  let value = crc ^ byte;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? (value >>> 1) ^ 0x82f63b78 : value >>> 1;
  }
  return value;
});
