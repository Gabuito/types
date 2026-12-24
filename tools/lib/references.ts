import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { type Outcome, run } from "./process.ts";

export const levels = ["O0", "O2"] as const;
export type Level = (typeof levels)[number];
export type Target = "linux-x64" | "windows-x64";

export const referenceFile = (program: string, level: Level, target: Target) =>
  `${program}-${level}${target === "windows-x64" ? ".exe" : ""}`;

export function compileReference(source: string, level: Level, target: Target, output: string, extra: string[] = []): Outcome {
  const flags = ["-std=c17", `-${level}`, "-Wall", "-Wextra", "-Werror", "-ffp-contract=off"];
  if (target === "windows-x64") {
    flags.push("-D_CRT_SECURE_NO_WARNINGS");
    if (process.platform !== "win32") flags.push("--target=x86_64-w64-mingw32");
  }
  return run(["clang", ...flags, ...extra, source, "-o", output]);
}

export function names(folder: string): string[] {
  return existsSync(folder) ? readdirSync(folder).sort() : [];
}

export const programSource = (tests: string, program: string) => join(tests, "programs", program, "ref.c");
