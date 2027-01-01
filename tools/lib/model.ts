// Format of the results, common to the comparer and the report.

export type Status = "pass" | "fail" | "not-run";

export interface Check {
  id: string;
  subject: "reference" | "types";
  status: Status;
  // Reason for not having passed.
  detail?: string;
}

export const implementations = ["c-O0", "c-O2", "node", "types-build", "types-run"] as const;
export type Implementation = (typeof implementations)[number];

export interface Measure {
  program: string;
  implementation: Implementation;
  rounds: number;
  medianMs: number;
  // Half the distance between the first and the third quartile.
  spreadMs: number;
  binaryBytes?: number;
  compileMs?: number;
  peakMemoryKb?: number;
  instructions?: number;
}

export interface Results {
  commit: string;
  date: string;
  platform: string;
  machine: string;
  compiler: string | null;
  compilerSha256: string | null;
  node: string;
  // What may have changed the measurements.
  notes: string[];
  checks: Check[];
  // The compiler's own tests, which only run here in the directory built by tools/kit.ts. "ok" is null in what did not run.
  compilerTests?: { name: string; ok: boolean | null; detail: string }[];
  measures: Measure[];
  // Second measurement of the programs where the noise did not allow concluding whether there was a regression.
  remeasures?: Measure[];
  problems: string[];
}

// Systems tested outside the session host, on a real computer.
export const isDevice = (platform: string) => platform === "windows-x64" || platform === "linux-x64-wsl";

// Where a result was measured. The model of a person's computer does not need to be public. A virtual
// machine that shows the host's processor is only known through --virtual.
export function machineName(platform: string, model = "?", virtual = false): string {
  if (!isDevice(platform)) return model;
  if (process.env["GITHUB_ACTIONS"]) return "uma máquina virtual do GitHub";
  return virtual || /QEMU|KVM|Virtual/i.test(model) ? "uma máquina virtual" : "um computador real";
}

export function median(values: number[]): number {
  return quantile(values, 0.5);
}

export function quantile(values: number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const low = sorted[Math.floor(position)] ?? NaN;
  const high = sorted[Math.ceil(position)] ?? NaN;
  return low + (high - low) * (position - Math.floor(position));
}

export function typesTotals(checks: Check[]): Record<Status | "total", number> {
  const totals = { pass: 0, fail: 0, "not-run": 0, total: 0 };
  for (const check of checks) {
    if (check.subject !== "types") continue;
    totals[check.status]++;
    totals.total++;
  }
  return totals;
}

// A check of Types can only be approved or declared as not run.
// What has passed once stays in required.json and cannot go back.
export function findProblems(checks: Check[], required: string[]): string[] {
  const problems: string[] = [];
  const byId = new Map(checks.map((check) => [check.id, check]));
  for (const check of checks) {
    if (check.status === "fail" || (check.subject === "reference" && check.status !== "pass")) {
      problems.push(`${check.id}: ${check.detail ?? check.status}`);
    }
    if (check.subject === "types" && check.status === "pass" && !required.includes(check.id)) {
      problems.push(`${check.id}: passou; inclua em tests/required.json para não regredir`);
    }
  }
  for (const id of required) {
    const check = byId.get(id);
    if (!check) problems.push(`${id}: obrigatório, mas o teste não existe`);
    else if (check.status === "not-run") problems.push(`${id}: obrigatório, mas não rodou (${check.detail})`);
  }
  return problems;
}
