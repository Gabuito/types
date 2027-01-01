import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { run } from "../lib/process.ts";
import { checkLine, readApproved } from "../lib/release.ts";
import { previousVersion } from "../lib/version.ts";

test("um commit de uma linha própria só vira versão se estiver na main e descender da versão anterior", () => {
  const folder = mkdtempSync(join(tmpdir(), "types-release-"));
  const git = (...args: string[]): string => {
    const identity = ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false"];
    const { exit, stdout, stderr } = run(["git", "-C", folder, ...identity, ...args]);
    if (exit !== 0) throw new Error(stderr);
    return stdout.trim();
  };
  const commit = (message: string): string => {
    git("commit", "-q", "--allow-empty", "-m", message);
    return git("rev-parse", "HEAD");
  };
  try {
    git("init", "-q", "-b", "main");
    const old = commit("antes de tudo");
    git("tag", "v0.1.0", old);
    const early = commit("entre as duas versões");
    git("tag", "v0.2.0", commit("0.2.0"));
    const feature = commit("parte da próxima versão");

    git("checkout", "-q", "-b", "linha", "v0.2.0");
    const fix = commit("correção");
    const check = (at: string, version: string, released: string[]) => checkLine(folder, at, "main", version, released);
    assert.throws(() => check(fix, "0.2.1", ["0.1.0", "0.2.0"]), /contido na main/);

    git("checkout", "-q", "main");
    git("merge", "-q", "--no-ff", "-m", "traz a correção", "linha");
    check(fix, "0.2.1", ["0.1.0", "0.2.0"]);
    check(git("rev-parse", "main"), "0.3.0", ["0.1.0", "0.2.0"]);
    assert.throws(() => check(early, "0.2.1", ["0.1.0", "0.2.0"]), /não descende da versão anterior, v0\.2\.0/);

    // The next version cannot leave from a commit that does not have the fixes of the previous one yet.
    git("tag", "v0.2.1", fix);
    assert.throws(() => check(feature, "0.3.0", ["0.1.0", "0.2.0", "0.2.1"]), /não descende da versão anterior, v0\.2\.1/);
    check(git("rev-parse", "main"), "0.3.0", ["0.1.0", "0.2.0", "0.2.1"]);
    // The first version has no previous one; a missing tag is an error, and not an approval.
    check(old, "0.1.0", []);
    assert.throws(() => check(fix, "0.2.2", ["0.2.1", "0.2.1-rc.9", "0.2.1-rc.10", "0.2.0", "0.2.2-rc.1"]), /merge-base/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("a versão anterior é a mais nova entre as mais antigas", () => {
  assert.equal(previousVersion("0.2.2", ["0.3.0", "0.2.1", "0.2.10", "0.1.0"]), "0.2.1");
  assert.equal(previousVersion("0.1.0", ["0.2.0"]), null);
});

test("a validação precisa ser do próprio commit, e aprovada", () => {
  const folder = mkdtempSync(join(tmpdir(), "types-release-"));
  const save = (commit: string, content: object) => {
    mkdirSync(join(folder, "commits", commit), { recursive: true });
    writeFileSync(join(folder, "commits", commit, "validacao.json"), JSON.stringify(content));
  };
  try {
    save("aaa", { commit: "aaa", approved: true });
    save("bbb", { commit: "bbb", approved: false });
    save("ccc", { commit: "aaa", approved: true });
    assert.equal(readApproved(folder, "aaa").commit, "aaa");
    assert.throws(() => readApproved(folder, "bbb"), /reprovada/);
    assert.throws(() => readApproved(folder, "ccc"), /outro commit/);
    assert.throws(() => readApproved(folder, "ddd"), /sem validação/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
