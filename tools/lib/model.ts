// Formato dos resultados, comum ao comparador e ao relatório.

export type Status = "pass" | "fail" | "not-run";

export interface Check {
  id: string;
  subject: "reference" | "types";
  status: Status;
  // Motivo de não ter passado.
  detail?: string;
}

export const implementations = ["c-O0", "c-O2", "node", "types-build", "types-run"] as const;
export type Implementation = (typeof implementations)[number];

export interface Measure {
  program: string;
  implementation: Implementation;
  rounds: number;
  medianMs: number;
  // Metade da distância entre o primeiro e o terceiro quartil.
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
  // O que pode ter mudado as medidas.
  notes: string[];
  checks: Check[];
  // Testes próprios do compilador, que só rodam aqui na pasta montada por tools/kit.ts. "ok" é null no que não rodou.
  compilerTests?: { name: string; ok: boolean | null; detail: string }[];
  measures: Measure[];
  // Segunda medição dos programas em que o ruído não deixou concluir se houve regressão.
  remeasures?: Measure[];
  problems: string[];
}

// Sistemas testados fora do host da sessão, em um computador de verdade.
export const isDevice = (platform: string) => platform === "windows-x64" || platform === "linux-x64-wsl";

// Onde um resultado foi medido. O modelo do computador de uma pessoa não precisa ser público. Uma máquina
// virtual que mostra o processador do hospedeiro só se conhece pelo --virtual.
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

// Uma verificação da Types só pode estar aprovada ou declaradamente não executada.
// O que já passou uma vez fica em required.json e não pode voltar atrás.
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
