// What a commit has to be to become a version, besides having a valid version.json.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Validation } from "./report.ts";
import { run } from "./process.ts";
import { previousVersion } from "./version.ts";

/**
 * A version can leave from a line of its own, behind main, to carry only fixes. Its commit has to be
 * contained in main, so that no fix is lost, and to descend from the previous version.
 */
export function checkLine(folder: string, commit: string, main: string, version: string, released: string[]): void {
  const contains = (older: string, newer: string): boolean => {
    const { exit, stderr } = run(["git", "-C", folder, "merge-base", "--is-ancestor", older, newer]);
    if (exit !== 0 && exit !== 1) throw new Error(`git merge-base: ${stderr}`);
    return exit === 0;
  };
  if (!contains(commit, main)) throw new Error("o commit da versão precisa estar contido na main");
  const previous = previousVersion(version, released);
  if (previous !== null && !contains(`refs/tags/v${previous}`, commit)) {
    throw new Error(`o commit da versão não descende da versão anterior, v${previous}`);
  }
}

/** The complete and approved validation of this same commit, kept in the historico branch. */
export function readApproved(history: string, commit: string): Validation {
  const file = join(history, "commits", commit, "validacao.json");
  if (!existsSync(file)) throw new Error("commit sem validação; rode node tools/validate.ts");
  const validation: Validation = JSON.parse(readFileSync(file, "utf8"));
  if (validation.commit !== commit) throw new Error("a validação guardada é de outro commit");
  if (!validation.approved) throw new Error("a validação deste commit foi reprovada");
  return validation;
}
