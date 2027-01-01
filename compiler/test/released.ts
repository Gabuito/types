// The published versions, which the tests rebuild to compare with the current one.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./system.ts";

export const versions: Record<string, { commit: string; sha256: string; cases: string[]; documents: string[] }> = {
  "0.1.0": {
    commit: "cbce443",
    sha256: "9b64e049badf365fe5d50e882145929337be411b9c5af21eeb33b8480874955b", // from types-0.1.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "programs.txt", "programs-1.txt"],
    documents: ["types-0.md", "types-1.md"],
  },
  "0.2.1": {
    commit: "6210ce2",
    sha256: "a4b0d239b5faca1ee4f43cf6f03bde6f90128d9a43cf04b2037574cb7e9f48c4", // from types-0.2.1-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md"],
  },
  "0.3.0": {
    commit: "f2d55df",
    sha256: "741db04c52de98cf42cf993a38b32c07613772b08277716d66ddb20aa32bfa26", // from types-0.3.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md"],
  },
  "0.3.1": {
    commit: "af87cd4",
    sha256: "c8b6749926b1b05e21798fdde59058e34997ebf10eee48baec00bf4ae1a4cef6", // from types-0.3.1-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md"],
  },
  "0.4.0": {
    commit: "54f762e",
    sha256: "ca5ce2f8662b7780222bbcfea1b00cdfc2ab8bc13e3ab5da93b87f312f666703", // from types-0.4.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.5.0": {
    commit: "a7a21c5",
    sha256: "f146364949226920608d656e7e52a66a8b9ac6566ec28dc226edd6379a44ec10", // from types-0.5.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.5.1": {
    commit: "fe781b8",
    sha256: "3f171faa4e612c2b4ba0481b8c9d16f1df48b36af965d7d6faf5c6488fa35f3d", // from types-0.5.1-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.5.2": {
    commit: "5e6899c",
    sha256: "024ff7c5523dac36c0f3a9e471e342eeda4cff56098d04ad76db3bc5c7a4c614", // from types-0.5.2-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.5.3": {
    commit: "b8c1001",
    sha256: "a736ddbb4ad201869a50e15b6c6e9e479cf8b9d14f52668182309e30ddacef5d", // from types-0.5.3-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.6.0": {
    commit: "53cf32a",
    sha256: "3b935c078a7421ecf2ba971d3f23def69708120dfac3b19571383474ad6daad0", // from types-0.6.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
  "0.7.0": {
    commit: "34d92ab",
    sha256: "2cbb4bef012a0468a1ed6cb2e14650e8e51228aba7966415e2084d80d7cdc232", // from types-0.7.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
};

// Rebuilds a version from its commit, in an empty directory, and checks the bytes against the published ones. Returns the
// compiler and a function that runs a command in the directory.
export function rebuild(version: string, old: string): { before: string; sh: (command: string) => void } {
  const { commit, sha256 } = versions[version]!;
  const sh = (command: string) => {
    const result = spawnSync("bash", ["-c", `set -o pipefail; ${command}`], { cwd: old, encoding: "utf8" });
    if (result.status !== 0) {
      console.error(`${command}\n${result.stdout}${result.stderr}`);
      process.exit(1);
    }
  };
  sh(`git -C '${root}' archive ${commit} compiler docs tests tools version.json | tar x`);
  // The link of the chain that compiled it, which compiler/build.sh has already rebuilt.
  const link = spawnSync("bash", ["-c", "tail -n 1 compiler/chain.txt 2>/dev/null | cut -d' ' -f1"], { cwd: old, encoding: "utf8" }).stdout.trim();
  sh(`${link === "" ? "" : `TYPES_PREVIOUS='${join(root, "build/chain", link)}' `}bash compiler/build.sh`);
  const before = join(old, "build/linux-x64/types");
  const hash = createHash("sha256").update(readFileSync(before)).digest("hex");
  if (hash !== sha256) {
    console.error(`o compilador refeito de ${commit} não é o da ${version}: ${hash}`);
    process.exit(1);
  }
  return { before, sh };
}
