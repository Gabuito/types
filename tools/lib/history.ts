import { type Measure, type Results, implementations, median, typesTotals } from "./model.ts";
import type { Release } from "./git.ts";
import { compareVersions, parseVersion } from "./version.ts";

// A line of historico.jsonl: a commit of main on one system.
export interface Entry {
  commit: string;
  date: string;
  platform: string;
  machine: string;
  compiler: string | null;
  // Missing in the old entries.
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

// The ratio against C, measured on the same machine and in the same rounds, cancels most of what
// changes from one day to another. It does not cancel a change of processor: with the same bytes, the ratio of one
// program has already been 0.33 on one and 0.82 on another. So only times of the same one are compared.
export function timeRatio(entry: Measured, program: string, implementation: string): number | undefined {
  const measured = findMeasure(entry, program, implementation);
  const base = findMeasure(entry, program, "c-O0");
  return measured && base ? measured.medianMs / base.medianMs : undefined;
}

// The smallest and the largest ratio that the spread of both measurements allows.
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
  // The increase went past the limit, but fits in the spread, and a second measurement did not confirm it.
  inconclusive: boolean;
  // Ratio of the second measurement, if there was one.
  again?: number;
  // The released version compared with; without it, it was the previous measurements.
  release?: string;
}

export interface Comparison {
  regressions: Regression[];
  // Systems with no previous time from the same processor: it is not known whether there was a regression.
  uncompared: string[];
}

const window = 10;

// Compares the last entry of each system with the 10 previous ones: the times, with the 10 previous
// ones that came from the same processor, even if others came after them. Also compares with
// the last released version: a slow worsening, bit by bit, takes the 10 previous ones along.
export function findRegressions(entries: Entry[], releases: Release[]): Comparison {
  const newestFirst = [...releases].sort((a, b) => compareVersions(parseVersion(b.version), parseVersion(a.version)));
  const found: Regression[] = [];
  const uncompared: string[] = [];
  for (const platform of new Set(entries.map((entry) => entry.platform))) {
    const series = entries.filter((entry) => entry.platform === platform);
    const latest = series.at(-1)!;
    const earlier = series.slice(-1 - window, -1);
    const alike = series.slice(0, -1).filter((entry) => entry.machine === latest.machine && entry.measures.length > 0).slice(-window);
    const programs = new Set(latest.measures.map((measure) => measure.program));
    if (programs.size > 0 && alike.length === 0) uncompared.push(platform);
    // The very commit of a version is compared with the previous version.
    const release = newestFirst.find((item) => item.commit !== latest.commit);
    const atRelease = series.filter((entry) => entry.commit === release?.commit);
    const baselines: { earlier: Entry[]; alike: Entry[]; release?: string | undefined }[] = [
      { earlier, alike },
      { earlier: atRelease, alike: atRelease.filter((entry) => entry.machine === latest.machine), release: release?.version },
    ];

    for (const { earlier, alike, release } of baselines) {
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
          if (now > before * limit) found.push({ platform, program, metric, before, now, inconclusive: false, ...(release && { release }) });
        };
        const compareTime = (metric: string, implementation: string) => {
          const limit = 1.25;
          const now = timeRatio(latest, program, implementation);
          const range = timeRange(latest, program, implementation);
          const known = alike.filter((entry) => timeRatio(entry, program, implementation) !== undefined);
          if (now === undefined || !range || known.length === 0) return;
          const before = median(known.map((entry) => timeRatio(entry, program, implementation)!));
          if (now <= before * limit) return;
          const beforeHigh = median(known.map((entry) => timeRange(entry, program, implementation)![1]));
          const again = timeRatio({ measures: latest.remeasures ?? [] }, program, implementation);
          const clear = range[0] > beforeHigh;
          const confirmed = again !== undefined && again > before * limit;
          const regression: Regression = { platform, program, metric, before, now, inconclusive: !clear && !confirmed };
          if (again !== undefined) regression.again = again;
          if (release) regression.release = release;
          found.push(regression);
        };
        const smallest = (values: number[]) => Math.min(...values);

        // Instructions and size have almost no noise: one previous entry is enough.
        const binary = (entry: Entry) => findMeasure(entry, program, "types-build");
        compare("instruções", (entry) => binary(entry)?.instructions, smallest, 1.03, 1);
        compare("bytes do binário", (entry) => binary(entry)?.binaryBytes, smallest, 1.1, 1);
        for (const implementation of implementations.filter((item) => item.startsWith("types-"))) {
          const name = implementation === "types-build" ? "binário" : "runner";
          compareTime(`tempo do ${name}, em vezes o C -O0`, implementation);
        }
      }
    }
  }
  return { regressions: found, uncompared };
}
