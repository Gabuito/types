import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { run } from "./process.ts";

export const root = resolve(import.meta.dirname, "..", "..");
const branch = "historico";

export function git(...args: string[]): string {
  const outcome = run(["git", "-C", root, ...args]);
  if (outcome.failure || outcome.exit !== 0) throw new Error(`git ${args.join(" ")}: ${outcome.failure ?? outcome.stderr}`);
  return outcome.stdout.trim();
}

export interface Release {
  version: string;
  commit: string;
}

/** The released versions, by the GitHub tags. */
export function releases(): Release[] {
  const found = new Map<string, string>();
  // For an annotated tag, the line that ends in ^{} comes after and brings the commit.
  for (const [, commit, version] of git("ls-remote", "--tags", "origin").matchAll(/^(\S+)\s+refs\/tags\/v(.+?)(?:\^\{\})?$/gm)) {
    found.set(version!, commit!);
  }
  return [...found].map(([version, commit]) => ({ version, commit }));
}

const hasBranch = () => git("ls-remote", "origin", `refs/heads/${branch}`) !== "";

// Opens the historico branch in a temporary directory, only while "use" runs.
export function withHistory<T>(use: (folder: string) => T): T {
  const folder = join(mkdtempSync(join(tmpdir(), "types-historico-")), "work");
  const temporary = `${branch}-novo-${process.pid}`;
  if (hasBranch()) {
    git("fetch", "-q", "origin", branch);
    git("worktree", "add", "-q", "--detach", folder, "FETCH_HEAD");
  } else {
    git("worktree", "add", "-q", "--detach", "--no-checkout", folder, "HEAD");
    git("-C", folder, "checkout", "-q", "--orphan", temporary);
    // The branch is born empty, without the code files.
    git("-C", folder, "read-tree", "--empty");
    git("-C", folder, "clean", "-ffdxq");
  }
  try {
    return use(folder);
  } finally {
    git("worktree", "remove", "--force", folder);
    if (git("branch", "--list", temporary) !== "") git("branch", "-qD", temporary);
    rmSync(join(folder, ".."), { recursive: true, force: true });
  }
}

// Writes to the history and pushes. If another session pushed first, redoes it on top of what that one pushed.
export function updateHistory(message: string, update: (folder: string) => void): void {
  for (let attempt = 1; ; attempt++) {
    const failure = withHistory((folder) => {
      update(folder);
      git("-C", folder, "add", "-A");
      if (git("-C", folder, "status", "--porcelain") === "") return null;
      git("-C", folder, "commit", "-qm", message);
      const push = run(["git", "-C", folder, "push", "-q", "origin", `HEAD:refs/heads/${branch}`]);
      return push.exit === 0 ? null : push.stderr;
    });
    if (failure === null) return;
    if (attempt === 4) throw new Error(`não consegui enviar o histórico: ${failure}`);
  }
}
