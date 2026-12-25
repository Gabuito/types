// A licença da Types e os créditos de terceiros acompanham toda cópia do compilador.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const licenseFiles = ["LICENSE", "THIRD-PARTY.md"] as const;

/** Copia os dois arquivos para out; falha antes de copiar se um deles faltar ou estiver vazio. */
export function copyLicense(root: string, out: string): void {
  for (const name of licenseFiles) {
    const path = join(root, name);
    if (!existsSync(path) || readFileSync(path, "utf8").trim() === "") throw new Error(`falta o arquivo ${name}`);
  }
  for (const name of licenseFiles) copyFileSync(join(root, name), join(out, name));
}
