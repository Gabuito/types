// The Types licence and the third-party credits go with every copy of the compiler.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const licenseFiles = ["LICENSE", "THIRD-PARTY.md"] as const;

/** Copies both files to out; fails before copying if one of them is missing or empty. */
export function copyLicense(root: string, out: string): void {
  for (const name of licenseFiles) {
    const path = join(root, name);
    if (!existsSync(path) || readFileSync(path, "utf8").trim() === "") throw new Error(`falta o arquivo ${name}`);
  }
  for (const name of licenseFiles) copyFileSync(join(root, name), join(out, name));
}
