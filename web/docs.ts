// The search in the documentation, for the person and for an agent. The index is one file, made by build.ts.

export interface Part {
  /** From the start of the site, as in docs/manual/#errors. */
  url: string;
  page: string;
  title: string;
  /** 1 is a page, 2 a section, 3 a part of a section. */
  level: number;
  text: string;
}
export const site = new URL("..", import.meta.url).href;

let index: Promise<Part[]> | null = null;
export const parts = () => (index ??= fetch(new URL("search.json", import.meta.url)).then((response) => response.json() as Promise<Part[]>));

/** The parts that have all the words, with the best ones first. */
export async function search(query: string): Promise<{ part: Part; around: string }[]> {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const found: { part: Part; points: number; around: string }[] = [];
  for (const part of await parts()) {
    const title = `${part.page} ${part.title}`.toLowerCase();
    const text = part.text.toLowerCase();
    if (!words.every((word) => title.includes(word) || text.includes(word))) continue;
    const points = words.reduce((sum, word) => sum + (part.title.toLowerCase().includes(word) ? 20 : 0) + Math.min(text.split(word).length - 1, 8), 0);
    // The manual and the library before the exact rules, which repeat them at length.
    const at = Math.max(text.indexOf(words[0]!), 0);
    const start = at < 60 ? 0 : part.text.indexOf(" ", at - 50) + 1;
    const around = part.text.slice(start, at + 110).replace(/\[([^\]]+)\]\([^)]*\)?/g, "$1").replace(/```\w*|[`*#|]/g, "").replace(/\s+/g, " ").trim();
    found.push({ part, points: points + (/^docs\/(types-\d|compiler)/.test(part.url) ? 0 : 40), around: `${start > 0 ? "…" : ""}${around}…` });
  }
  return found.sort((a, b) => b.points - a.points);
}

/** A whole page or one section, by its address, with or without docs/ and the rest of the site. */
export async function read(address: string): Promise<string | null> {
  const wanted = address.replace(site, "").replace(/^https:\/\/gabuito\.github\.io\/types\//, "").replace(/^\/?(docs\/)?/, "").replace(/(\.md)?\/?(#|$)/, "/$2");
  const all = await parts();
  const same = ({ url }: Part) => [wanted, `docs/${wanted}`].includes(decodeURIComponent(url)) || [wanted, `docs/${wanted}`].includes(url);
  const first = all.findIndex(same);
  if (first < 0) return null;
  const { level, url } = all[first]!;
  const page = url.split("#")[0];
  let end = first + 1;
  while (end < all.length && all[end]!.level > level && all[end]!.url.split("#")[0] === page) end++;
  return `${all.slice(first, end).map((part) => `${"#".repeat(part.level)} ${part.title}\n\n${part.text}`).join("\n\n")}\n`;
}
