import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { type VersionFile, checkVersion, compareVersions, parseVersion } from "../lib/version.ts";

const today = new Date("2027-03-10T00:00:00Z");
const check = (version: string, released: string[], more: Partial<VersionFile> = {}) =>
  checkVersion({ version, compatibleSince: version, breaking: [], name: null, ...more }, released, today);

test("SemVer até a 1.0.0 e CalVer depois", () => {
  assert.equal(parseVersion("0.3.1").scheme, "semver");
  assert.equal(parseVersion("1.0.0-rc.1").scheme, "semver");
  assert.equal(parseVersion("2027.1.0").scheme, "calver");
  for (const wrong of ["1.0.1", "1.1.0", "2.0.0", "2027.13.0", "2027.0.1", "2027.01.0", "1.0", "1.0.0-rc.01", "v0.1.0"]) {
    assert.throws(() => parseVersion(wrong), /inválida/, wrong);
  }
});

test("ordem das versões", () => {
  const ordered = ["0.1.0-rc.2", "0.1.0-rc.10", "0.1.0", "0.2.0", "0.10.0", "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-rc.1", "1.0.0", "2027.2.0", "2027.10.0"];
  const sorted = ordered.map(parseVersion).reverse().sort(compareVersions);
  assert.deepEqual(sorted, ordered.map(parseVersion));
});

test("CalVer e nome comercial só depois da 1.0.0", () => {
  assert.throws(() => check("2027.3.0", ["0.9.0"]), /só vale depois/);
  assert.throws(() => check("0.10.0", ["0.9.0", "1.0.0"]), /AAAA/);
  assert.throws(() => check("2027.4.0", ["1.0.0"]), /futuro/);
  assert.throws(() => check("0.1.0", [], { name: "Types 1" }), /nome comercial/);
  check("2027.3.0", ["1.0.0"], { compatibleSince: "1.0.0", name: "Types 2" });
});

test("a quebra de compatibilidade é sempre declarada", () => {
  check("0.1.0", []);
  assert.throws(() => check("0.2.0", ["0.1.0"]), /não diz o quê/);
  check("0.2.0", ["0.1.0"], { breaking: ["x virou y"] });
  check("0.2.0", ["0.1.0"], { compatibleSince: "0.1.0" });
  assert.throws(() => check("0.2.0", ["0.1.0"], { compatibleSince: "0.1.0", breaking: ["x"] }), /diz que não há/);
  assert.throws(() => check("0.2.1", ["0.2.0"], { breaking: ["x"] }), /correção/);
  assert.throws(() => check("0.2.0", ["0.1.0"], { compatibleSince: "0.1.5" }), /não foi lançada/);
});

test("uma correção só quebra compatibilidade por segurança", () => {
  const security = "Era aceito o que podia estragar a memória.";
  check("0.2.1", ["0.2.0"], { breaking: ["x"], security });
  assert.throws(() => check("0.2.1", ["0.2.0"], { security }), /não diz o quê/);
  assert.throws(() => check("0.2.1", ["0.2.0"], { breaking: ["x"], security: " " }), /não diz o que era aceito/);
  assert.throws(() => check("0.2.1", ["0.2.0"], { compatibleSince: "0.2.0", security }), /security é só/);
  assert.throws(() => check("0.2.2", ["0.2.0", "0.2.1"], { compatibleSince: "0.2.0", security }), /security é só/);
  assert.throws(() => check("0.3.0", ["0.2.0"], { breaking: ["x"], security }), /security é só/);
  check("0.2.2", ["0.2.0", "0.2.1"], { compatibleSince: "0.2.1" }); // the next one continues from the one that broke
});

test("version.json do repositório é válido", () => {
  const file: VersionFile = JSON.parse(readFileSync(new URL("../../version.json", import.meta.url), "utf8"));
  // Every released version has its notes in docs/versoes; so does the one being prepared.
  const noted = readdirSync(new URL("../../docs/versoes", import.meta.url)).map((name) => name.replace(/\.md$/, ""));
  checkVersion(file, noted.filter((version) => version !== file.version), new Date());
});
