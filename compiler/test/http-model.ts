// O que std/http deve responder, escrito a partir da seção 10 de docs/types-3.md e das RFCs 9110 e 9112, e não a
// partir de std/http.ty. Cada linha é julgada quando o LF chega, ou quando passa do limite sem ele.
export type Seen = { method: string; path: string; query: string; headers: [string, string][]; body: string };
export type Step = { continue: true } | { refuse: number } | { request: Seen; stays: boolean; isHead: boolean };
export type Limits = { target: number; head: number; body: number };
export const DEFAULTS: Limits = { target: 8192, head: 16384, body: 1 << 20 };

const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+/;
const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
const HOST = /^(?:\[[0-9A-Fa-f:.]{2,}\]|[!$%&'()*+,;=._~0-9A-Za-z-]+|)$/;

function isHost(text: string): boolean {
  const cut = /^(\[[^\]]*\]|[^:]*)(?::(\d*))?$/.exec(text);
  return cut !== null && HOST.test(cut[1]!) && (cut[2] === undefined || cut[1] !== "");
}
const plain = (host: string) => host.toLowerCase().replace(/:(80)?$/, "");

// Bytes como texto em latin1.
export function model(input: string, limits: Limits = DEFAULTS): Step[] {
  const steps: Step[] = [];
  let pos = 0;
  const refuse = (status: number) => (steps.push({ refuse: status }), steps);
  while (true) {
    // ---- primeira linha
    const lf = input.indexOf("\n", pos);
    if (lf < 0 && input.length - pos <= limits.target + 64) return steps;
    const line = input.slice(pos, lf < 0 ? undefined : lf);
    const word = TOKEN.exec(line)?.[0] ?? "";
    if (word.length > 32) return refuse(501);
    if (word === "" || line[word.length] !== " ") return refuse(400);
    if (!METHODS.includes(word)) return refuse(501);
    const rest = line.slice(word.length + 1);
    const target = rest.split(" ", 1)[0]!;
    const question = target.indexOf("?") < 0 ? target.length : target.indexOf("?");
    let wrong = target.length;
    for (let i = 0; i < target.length; i++) {
      const c = target[i]!;
      const good = i === question ? true : i < question ? /[!$%&'()*+,;=:@\/._~0-9A-Za-z|\[\]-]/.test(c) : /[!$%&'()*+,;=:@\/?._~0-9A-Za-z|\[\]{}^`\\-]/.test(c);
      if (!good || (c === "%" && !/^%(?!00)[0-9A-Fa-f]{2}/.test(target.slice(i, i + 3)))) {
        wrong = i;
        break;
      }
    }
    if (wrong < target.length && wrong < limits.target) return refuse(400);
    if (target.length > limits.target) return refuse(414);
    if (target === "" || lf < 0 || !rest.endsWith("\r") || rest[target.length] !== " ") return refuse(400);
    const version = rest.slice(target.length + 1, -1);
    if (!/^HTTP\/\d\.\d$/.test(version)) return refuse(400);
    if (version !== "HTTP/1.1" && version !== "HTTP/1.0") return refuse(505);
    let path = target.slice(0, question);
    const query = target.slice(question + 1);
    let authority: string | null = null;
    if (!path.startsWith("/") && !(target === "*" && word === "OPTIONS")) {
      const whole = /^http:\/\/([^\/]*)(.*)$/i.exec(path);
      if (whole === null) return refuse(400);
      authority = whole[1]!;
      path = whole[2] === "" ? "/" : whole[2]!;
    }
    pos = lf + 1;
    // ---- cabeçalhos
    let used = 0;
    const fields = (): [string, string][] | number | null => {
      const all: [string, string][] = [];
      while (true) {
        const end = input.indexOf("\n", pos);
        if ((end < 0 ? input.length : end + 1) - pos > limits.head - used) return 431;
        if (end < 0) return null;
        const one = input.slice(pos, end);
        if (!one.endsWith("\r")) return 400;
        used += end + 1 - pos;
        pos = end + 1;
        if (one === "\r") return all;
        if (all.length === 100) return 431;
        const parts = /^([^:]*):[ \t]*([\t\x20-\x7e\x80-\xff]*?)[ \t]*\r$/.exec(one);
        if (parts === null || TOKEN.exec(parts[1]!)?.[0] !== parts[1]) return 400;
        all.push([parts[1]!.toLowerCase(), parts[2]!]);
      }
    };
    const headers = fields();
    if (headers === null) return steps;
    if (typeof headers === "number") return refuse(headers);
    const all = (name: string) => headers.filter((one) => one[0] === name).map((one) => one[1]);
    const old = version === "HTTP/1.0";
    const [hosts, lengths, codings] = [all("host"), all("content-length"), all("transfer-encoding")];
    if (hosts.length > 1 || (hosts.length === 0 && !old) || !hosts.every(isHost)) return refuse(400);
    if (lengths.length + codings.length > 1) return refuse(400);
    if (authority !== null && (authority === "" || !isHost(authority) || (hosts.length === 1 && plain(hosts[0]!) !== plain(authority)))) return refuse(400);
    const options = all("connection").join(",").toLowerCase().split(",").map((one) => one.replace(/^[ \t]+|[ \t]+$/g, ""));
    const stays = !options.includes("close") && (!old || options.includes("keep-alive"));
    const expects = !old && all("expect").some((one) => one.toLowerCase() === "100-continue");
    // ---- corpo
    let body = "";
    if (codings.length === 1) {
      if (old || codings[0]!.toLowerCase() !== "chunked") return refuse(400);
      if (expects) steps.push({ continue: true });
      while (true) {
        const end = input.indexOf("\n", pos);
        const text = input.slice(pos, end < 0 ? undefined : end);
        const digits = /^[0-9A-Fa-f]*/.exec(text)![0];
        if (digits.length > 16) return refuse(400);
        if (digits.length === text.length && end < 0) return steps;
        if (digits === "") return refuse(400);
        const after = text.slice(digits.length);
        // O que vem depois do número é uma extensão, que começa por ; e talvez por espaços.
        const extra = /^(?:[ \t]*(?:;[\t\x20-\x7e\x80-\xff]*)?)/.exec(after)![0];
        const spaces = /^[ \t]*/.exec(after)![0];
        const next = after.slice(extra.length);
        if (spaces.length === extra.length && next !== "" && (spaces !== "" || next[0] !== "\r")) return refuse(400);
        if (extra.length > limits.head - used) return refuse(431);
        if (end < 0) {
          if (next !== "" && next !== "\r") return refuse(400);
          return steps;
        }
        if (next !== "\r") return refuse(400);
        used += extra.length;
        pos = end + 1;
        const size = BigInt(`0x${digits}`);
        if (size === 0n) break;
        if (size > BigInt(limits.body - body.length)) return refuse(413);
        const piece = input.slice(pos, pos + Number(size));
        body += piece;
        pos += piece.length;
        if (piece.length < Number(size)) return steps;
        const gap = input.slice(pos, pos + 2);
        if (!"\r\n".startsWith(gap)) return refuse(400);
        if (gap.length < 2) return steps;
        pos += 2;
      }
      const trailers = fields();
      if (trailers === null) return steps;
      if (typeof trailers === "number") return refuse(trailers);
    } else if (lengths.length === 1) {
      const text = lengths[0]!;
      if (!/^\d+$/.test(text) || BigInt(text) >= 1n << 64n) return refuse(400);
      if (BigInt(text) > BigInt(limits.body)) return refuse(413);
      if (expects && Number(text) > 0) steps.push({ continue: true });
      body = input.slice(pos, pos + Number(text));
      if (body.length < Number(text)) return steps;
      pos += body.length;
    }
    steps.push({ request: { method: word, path, query, headers, body }, stays, isHead: word === "HEAD" });
    if (!stays) return steps;
  }
}
