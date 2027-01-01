// Brings a program to the forms of 0.3.0: applies the fixes and suggestions of those that left, one at
// a time, from the last to the first, until none remains.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { applyFix, reportsOf, type Report } from "./system.ts";

const left = [
  /^there is no type `number`/, /^arrays have no `forEach`/, /^this `for` has no update/, /^write a `string` with `write`/, /^for a new array with the same elements/,
  /^`(read|write)(Text|File)` is now in `std\/fs`/,
];
export const hasLeft = (report: Report) => left.some((one) => one.test(report.message));
// Asked for after the change of the file error.
const follows = (report: Report) => ["T0502", "T0505"].includes(report.code) && report.fix?.insert.includes("FileFailed") === true;

export type Converted = { text: string; rest: Report[] }; // what no fix solves
export function convert(command: string[], file: string, text: string): Converted {
  writeFileSync(file, text);
  for (;;) {
    const [path, ...before] = command;
    const { stdout } = spawnSync(path!, [...before, "check", file, "--json"], { encoding: "utf8", timeout: 60_000, maxBuffer: 1 << 28 });
    const reports = reportsOf(stdout);
    const fixes = reports.filter((one) => one.fix && (hasLeft(one) || follows(one)));
    if (fixes.length === 0) return { text: readFileSync(file, "utf8"), rest: reports };
    let source: Buffer = readFileSync(file);
    const lines = source.toString("latin1").split("\n");
    const placeOf = ({ fix }: Report) => {
      const [line, column] = fix!.at.slice(file.length + 1).split(":").map(Number);
      return lines.slice(0, line! - 1).reduce((sum, one) => sum + one.length + 1, column! - 1);
    };
    let end = Infinity;
    for (const [at, one] of fixes.map((one) => [placeOf(one), one] as const).sort(([a], [b]) => b - a)) {
      if (at + one.fix!.remove > end || at === end) continue; // touches the other one: left for the next round
      source = applyFix(source, one.fix!, file);
      end = at;
    }
    writeFileSync(file, source);
  }
}

// The opposite, to draw programs with the old forms: each time, a part of the places changes.
export function toOld(text: string, chance: () => boolean): string {
  const lines = text.replace(/(: |<|\| )f64\b(?!\()/g, (all, before: string) => (chance() ? `${before}number` : all)).split("\n");
  for (const [i, line] of lines.entries()) {
    const loop = /^( *)while \((.*)\) \{$/.exec(line);
    if (loop && chance()) lines[i] = `${loop[1]}for (; ${loop[2] === "true" ? "" : loop[2]};) {`;
    const each = /^( *)for \(const (\w+) of ([\w.]+)\) \{$/.exec(line);
    if (!each || !chance()) continue;
    const end = lines.indexOf(`${each[1]}}`, i);
    // Inside the function, these words would not do the same.
    if (end < 0 || lines.slice(i, end).some((one) => /\b(break|continue|return|throw|try)\b/.test(one))) continue;
    lines[i] = `${each[1]}${each[3]}.forEach((${each[2]}) => {`;
    lines[end] = `${each[1]}});`;
  }
  return lines.join("\n");
}
