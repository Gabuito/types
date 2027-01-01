import { type Entry, timeRatio } from "./history.ts";
import { decimal } from "./summary.ts";

const panel = { width: 260, height: 150, left: 34, right: 12, top: 34, bottom: 22 };
const columns = 3;
const series = [
  { implementation: "types-build", name: "Binário", color: "blue" },
  { implementation: "types-run", name: "Runner", color: "orange" },
];

// One panel per program: time of Types in multiples of C -O0, along the commits.
// Returns null while there is no measurement of Types.
export function timeChart(entries: Entry[]): string | null {
  const shown = entries.slice(-50);
  const programs = [...new Set(shown.flatMap((entry) => entry.measures.map((measure) => measure.program)))]
    .filter((program) => shown.some((entry) => series.some((s) => timeRatio(entry, program, s.implementation))))
    .sort();
  if (programs.length === 0) return null;

  const width = columns * panel.width;
  const height = 30 + Math.ceil(programs.length / columns) * panel.height;
  const parts: string[] = [];

  series.forEach((item, index) => {
    const x = panel.left + index * 90;
    parts.push(`<line x1="${x}" x2="${x + 16}" y1="14" y2="14" class="${item.color}"/>`);
    parts.push(`<text x="${x + 22}" y="18">${item.name}</text>`);
  });
  parts.push(`<line x1="${panel.left + 180}" x2="${panel.left + 196}" y1="14" y2="14" class="goal"/>`);
  parts.push(`<text x="${panel.left + 202}" y="18">C -O0, a meta do POC</text>`);

  programs.forEach((program, index) => {
    const values = series.map((item) => shown.map((entry) => timeRatio(entry, program, item.implementation)));
    const top = Math.max(1.2, ...values.flat().filter((value) => value !== undefined)) * 1.1;
    const right = panel.width - panel.right;
    const bottom = panel.height - panel.bottom;
    const x = (position: number) =>
      shown.length === 1 ? right : panel.left + ((right - panel.left) * position) / (shown.length - 1);
    const y = (value: number) => bottom - ((bottom - panel.top) * value) / top;

    parts.push(`<g transform="translate(${(index % columns) * panel.width} ${30 + Math.floor(index / columns) * panel.height})">`);
    const latest = values.map((line) => line.at(-1)).map((value) => (value === undefined ? "–" : `${decimal(value, 2)}x`));
    parts.push(`<text x="${panel.left}" y="14" class="title">${program}</text>`);
    parts.push(`<text x="${right}" y="14" text-anchor="end">${latest.join(" · ")}</text>`);
    parts.push(`<line x1="${panel.left}" x2="${right}" y1="${bottom}" y2="${bottom}" class="axis"/>`);
    parts.push(`<line x1="${panel.left}" x2="${right}" y1="${y(1)}" y2="${y(1)}" class="goal"/>`);
    parts.push(`<text x="${panel.left - 6}" y="${bottom + 4}" text-anchor="end">0</text>`);
    parts.push(`<text x="${panel.left - 6}" y="${y(1) + 4}" text-anchor="end">1x</text>`);
    values.forEach((line, seriesIndex) => {
      const color = series[seriesIndex]!.color;
      // A failure between two measurements breaks the line, instead of being hidden by it.
      let path = "";
      let drawing = false;
      line.forEach((value, position) => {
        if (value !== undefined) path += `${drawing ? "L" : "M"}${x(position).toFixed(1)} ${y(value).toFixed(1)}`;
        drawing = value !== undefined;
      });
      if (path) parts.push(`<path d="${path}" class="${color}"/>`);
      const last = line.at(-1);
      if (last !== undefined) parts.push(`<circle cx="${x(shown.length - 1)}" cy="${y(last)}" r="4" class="${color}"/>`);
    });
    parts.push("</g>");
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>Tempo da Types em relação ao C -O0, por programa e commit</title>
<style>
svg { background: #ffffff; }
text { font: 12px system-ui, sans-serif; fill: #666666; }
.title { font-weight: 600; fill: #191919; }
line, path { fill: none; stroke-width: 2; stroke-linejoin: round; }
.axis { stroke: #d8d8d8; stroke-width: 1; }
.goal { stroke: #8a8a8a; stroke-width: 1; stroke-dasharray: 4 3; }
line.blue, path.blue { stroke: #257de0; }
line.orange, path.orange { stroke: #f47230; }
circle { stroke: #ffffff; stroke-width: 2; }
circle.blue { fill: #257de0; }
circle.orange { fill: #f47230; }
@media (prefers-color-scheme: dark) {
  svg { background: #191919; }
  text { fill: #9c9c9c; }
  .title { fill: #efefef; }
  .axis { stroke: #3c3c3c; }
  line.blue, path.blue { stroke: #338ced; }
  line.orange, path.orange { stroke: #e76624; }
  circle { stroke: #191919; }
  circle.blue { fill: #338ced; }
  circle.orange { fill: #e76624; }
}
</style>
${parts.join("\n")}
</svg>
`;
}
