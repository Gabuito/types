import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { root } from "../lib/git.ts";
import { copyLicense, licenseFiles } from "../lib/license.ts";

function folders(run: (from: string, out: string) => void): void {
  const base = mkdtempSync(join(tmpdir(), "types-license-"));
  try {
    const from = join(base, "from");
    const out = join(base, "out");
    mkdirSync(from);
    mkdirSync(out);
    run(from, out);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
}

test("o repositório tem a licença e os créditos, copiados sem mudança", () => {
  folders((_, out) => {
    copyLicense(root, out);
    for (const name of licenseFiles) assert.deepEqual(readFileSync(join(out, name)), readFileSync(join(root, name)));
  });
});

test("sem um dos dois arquivos, ou com um vazio, nada é copiado", () => {
  for (const missing of licenseFiles) {
    for (const empty of [false, true]) {
      folders((from, out) => {
        for (const name of licenseFiles) if (name !== missing) writeFileSync(join(from, name), "texto\n");
        if (empty) writeFileSync(join(from, missing), "\n");
        assert.throws(() => copyLicense(from, out), new RegExp(`falta o arquivo ${missing}`));
        assert.deepEqual(readdirSync(out), []);
      });
    }
  }
});
