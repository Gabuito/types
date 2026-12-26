import { closeSync, openSync, readSync, realpathSync } from "node:fs";
import { join, sep } from "node:path";

function readNote(folder: string, name: string, limit: number): string {
  const root = realpathSync(folder);
  const path = realpathSync(join(root, name));
  if (!path.startsWith(root + sep)) {
    throw new Error("outside");
  }
  const file = openSync(path, "r");
  try {
    const bytes = Buffer.alloc(limit + 1);
    const length = readSync(file, bytes);
    if (length > limit) {
      throw new Error("too large");
    }
    return bytes.toString("utf8", 0, length);
  } finally {
    closeSync(file);
  }
}

for (const name of ["today.txt", "../secret.txt", "long.txt"]) {
  try {
    console.log(`${name}: ${readNote("notes", name, 20).trim()}`);
  } catch (e) {
    console.log(`${name}: ${(e as Error).message}`);
  }
}
