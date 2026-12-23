// O Node não dá acesso à instrução crc32. Esta referência usa uma tabela, um
// terceiro algoritmo que precisa chegar ao mesmo resultado.
import { report } from "../../support/crc32c.ts";

const table = Int32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? (value >>> 1) ^ 0x82f63b78 : value >>> 1;
  }
  return value;
});

report((crc, byte) => table[(crc ^ byte) & 0xff]! ^ (crc >>> 8));
