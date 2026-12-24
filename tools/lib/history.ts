import { type Measure, type Results, implementations, median, typesTotals, isDevice } from "./model.ts";

// Uma linha de historico.jsonl: um commit da main em um sistema.
export interface Entry {
  commit: string;
  date: string;
  platform: string;
  machine: string;
  compiler: string | null;
  // Ausentes nas entradas antigas.
  node?: string;
  notes?: string[];
  totals: ReturnType<typeof typesTotals>;
  problems: number;
  measures: Measure[];
  remeasures?: Measure[];
}

export function toEntry(results: Results): Entry {
  const { commit, date, platform, machine, compiler, node, notes, measures, remeasures } = results;
  return {
    commit,
    date,
    platform,
    machine,
    compiler,
    node,
    notes,
    totals: typesTotals(results.checks),
    problems: results.problems.length,
    measures,
    ...(remeasures && { remeasures }),
  };
}

type Measured = Pick<Entry, "measures">;

export function findMeasure(entry: Measured, program: string, implementation: string): Measure | undefined {
  return entry.measures.find((item) => item.program === program && item.implementation === implementation);
}

// Cada sessão pode cair em um computador diferente. A razão contra o C,
// medido na mesma máquina e nas mesmas rodadas, cancela a maior parte disso.
export function timeRatio(entry: Measured, program: string, implementation: string): number | undefined {
  const measured = findMeasure(entry, program, implementation);
  const base = findMeasure(entry, program, "c-O0");
  return measured && base ? measured.medianMs / base.medianMs : undefined;
}

// A menor e a maior razão que a dispersão das duas medidas permite.
function timeRange(entry: Measured, program: string, implementation: string): [low: number, high: number] | undefined {
  const measured = findMeasure(entry, program, implementation);
  const base = findMeasure(entry, program, "c-O0");
  if (!measured || !base) return undefined;
  return [
    (measured.medianMs - measured.spreadMs) / (base.medianMs + base.spreadMs),
    (measured.medianMs + measured.spreadMs) / Math.max(base.medianMs - base.spreadMs, Number.MIN_VALUE),
  ];
}

export interface Regression {
  platform: string;
  program: string;
  metric: string;
  before: number;
  now: number;
  // O aumento passou do limite, mas cabe na dispersão, e uma segunda medição não o confirmou.
  inconclusive: boolean;
  // Razão da segunda medição, se houve.
  again?: number;
}

const window = 10;

// Compara a última entrada de cada sistema com as 10 anteriores.
export function findRegressions(entries: Entry[]): Regression[] {
  const found: Regression[] = [];
  for (const platform of new Set(entries.map((entry) => entry.platform))) {
    const series = entries.filter((entry) => entry.platform === platform);
    const latest = series.at(-1)!;
    const earlier = series.slice(-1 - window, -1);
    const programs = new Set(latest.measures.map((measure) => measure.program));

    for (const program of programs) {
      const compare = (
        metric: string,
        value: (entry: Entry) => number | undefined,
        baseline: (values: number[]) => number,
        limit: number,
        minimum: number,
      ) => {
        const now = value(latest);
        const values = earlier.map(value).filter((item) => item !== undefined);
        if (now === undefined || values.length < minimum) return;
        const before = baseline(values);
        if (now > before * limit) found.push({ platform, program, metric, before, now, inconclusive: false });
      };
      const compareTime = (metric: string, implementation: string) => {
        const limit = 1.25;
        // Um computador real mede raramente, então ali uma medida anterior já serve de base.
        const minimum = isDevice(platform) ? 1 : 3;
        const now = timeRatio(latest, program, implementation);
        const range = timeRange(latest, program, implementation);
        const known = earlier.filter((entry) => timeRatio(entry, program, implementation) !== undefined);
        if (now === undefined || !range || known.length < minimum) return;
        const before = median(known.map((entry) => timeRatio(entry, program, implementation)!));
        if (now <= before * limit) return;
        const beforeHigh = median(known.map((entry) => timeRange(entry, program, implementation)![1]));
        const again = timeRatio({ measures: latest.remeasures ?? [] }, program, implementation);
        const clear = range[0] > beforeHigh;
        const confirmed = again !== undefined && again > before * limit;
        const regression: Regression = { platform, program, metric, before, now, inconclusive: !clear && !confirmed };
        if (again !== undefined) regression.again = again;
        found.push(regression);
      };
      const smallest = (values: number[]) => Math.min(...values);

      // Instruções e tamanho quase não têm ruído: basta uma entrada anterior.
      const binary = (entry: Entry) => findMeasure(entry, program, "types-build");
      compare("instruções", (entry) => binary(entry)?.instructions, smallest, 1.03, 1);
      compare("bytes do binário", (entry) => binary(entry)?.binaryBytes, smallest, 1.1, 1);
      for (const implementation of implementations.filter((item) => item.startsWith("types-"))) {
        const name = implementation === "types-build" ? "binário" : "runner";
        compareTime(`tempo do ${name}, em vezes o C -O0`, implementation);
      }
    }
  }
  return found;
}
