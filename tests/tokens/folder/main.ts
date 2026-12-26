import { closeSync, openSync, readSync, realpathSync } from "node:fs";
import { join, sep } from "node:path";

class Refused extends Error {}

function readNote(folder: string, name: string, limit: number): string {
  const root = realpathSync(folder);
  const path = realpathSync(join(root, name));
  if (!path.startsWith(root + sep)) {
    throw new Refused("outside");
  }
  const file = openSync(path, "r");
  try {
    const bytes = Buffer.alloc(limit + 1);
    let length = 0;
    while (length <= limit) {
      const count = readSync(file, bytes, length, bytes.length - length, null);
      if (count === 0) {
        return bytes.toString("utf8", 0, length);
      }
      length += count;
    }
  } finally {
    closeSync(file);
  }
  throw new Refused("too large");
}

for (const name of ["today.txt", "../secret.txt", "long.txt"]) {
  try {
    console.log(`${name}: ${readNote("notes", name, 20).trim()}`);
  } catch (e) {
    if (!(e instanceof Refused)) {
      throw e;
    }
    console.log(`${name}: ${e.message}`);
  }
}
