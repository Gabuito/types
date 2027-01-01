import { readFileSync } from "node:fs";

// JavaScript does not stop at these defects; the reference checks them by hand.
const choice = readFileSync(0, "latin1")[0] ?? "";
const input = choice.charCodeAt(0);
const defect =
  (choice === "i" && input >= 4) ||
  (choice === "o" && 0xffffffff + input > 0xffffffff) ||
  (choice === "d" && input - 100 === 0);

process.stdout.write(defect ? "before\n" : "before\nafter\n");
process.exitCode = defect ? 101 : 0;
