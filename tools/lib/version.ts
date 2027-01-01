// Version rules, described in docs/contrato.md.

// The version.json file, which also goes with each released version.
export interface VersionFile {
  // SemVer until 1.0.0; then, CalVer in the format YYYY.M.PATCH.
  version: string;
  // The oldest version whose programs this one still accepts and runs the same, without changes.
  compatibleSince: string;
  // What broke relative to the previous version and what to do in each case.
  breaking: string[];
  // Only in a fix that breaks the previous one: what the previous ones accepted and could damage memory.
  security?: string;
  // Commercial name, such as "Types 2". Only exists after 1.0.0.
  name: string | null;
}

export interface Version {
  scheme: "semver" | "calver";
  numbers: [number, number, number];
  // Parts of the pre-release: ["rc", "1"] in 1.0.0-rc.1.
  preview: string[];
}

const number = "(0|[1-9]\\d*)";
const part = "(?:0|[1-9]\\d*|\\d*[a-z][0-9a-z]*)";
const shape = new RegExp(`^${number}\\.${number}\\.${number}(?:-(${part}(?:\\.${part})*))?$`);

export function parseVersion(text: string): Version {
  const found = shape.exec(text);
  if (!found) throw new Error(`versão inválida: ${text}`);
  const numbers: Version["numbers"] = [Number(found[1]), Number(found[2]), Number(found[3])];
  const [major, minor, patch] = numbers;
  const preview = found[4]?.split(".") ?? [];
  if (major === 0 || (major === 1 && minor === 0 && patch === 0)) return { scheme: "semver", numbers, preview };
  if (major < 2026 || major > 9999 || minor < 1 || minor > 12) {
    throw new Error(`versão inválida: ${text}; depois da 1.0.0, o formato é AAAA.M.CORREÇÃO`);
  }
  return { scheme: "calver", numbers, preview };
}

// SemVer order, which also holds for CalVer: negative when a comes before b.
export function compareVersions(a: Version, b: Version): number {
  for (const i of [0, 1, 2] as const) {
    if (a.numbers[i] !== b.numbers[i]) return a.numbers[i] - b.numbers[i];
  }
  if (a.preview.length === 0 || b.preview.length === 0) return b.preview.length - a.preview.length;
  for (let i = 0; i < Math.min(a.preview.length, b.preview.length); i++) {
    const [x, y] = [a.preview[i]!, b.preview[i]!];
    if (x === y) continue;
    const [xNumber, yNumber] = [/^\d+$/.test(x), /^\d+$/.test(y)];
    if (xNumber && yNumber) return Number(x) - Number(y);
    if (xNumber !== yNumber) return xNumber ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return a.preview.length - b.preview.length;
}

// The newest of the released versions that come before this one.
export function previousVersion(text: string, released: string[]): string | null {
  const version = parseVersion(text);
  const earlier = released.filter((item) => compareVersions(parseVersion(item), version) < 0);
  return earlier.sort((a, b) => compareVersions(parseVersion(a), parseVersion(b))).at(-1) ?? null;
}

// Checks version.json against the versions already released and today's date.
export function checkVersion(file: VersionFile, released: string[], today: Date): Version {
  const version = parseVersion(file.version);
  const since = parseVersion(file.compatibleSince);
  const [major, minor, patch] = version.numbers;
  const stable = released.includes("1.0.0");

  if (released.includes(file.version)) throw new Error(`${file.version} já foi lançada`);
  if (version.scheme === "calver") {
    if (!stable) throw new Error("CalVer só vale depois da 1.0.0");
    if (major * 12 + minor > today.getUTCFullYear() * 12 + today.getUTCMonth() + 1) throw new Error(`${file.version} está no futuro`);
  } else if (stable) {
    throw new Error("depois da 1.0.0, a versão é AAAA.M.CORREÇÃO");
  }
  if (file.name !== null && version.scheme === "semver") throw new Error("o nome comercial só existe depois da 1.0.0");

  if (compareVersions(since, version) > 0) throw new Error("compatibleSince é posterior à própria versão");
  if (file.compatibleSince !== file.version && !released.includes(file.compatibleSince)) {
    throw new Error(`compatibleSince aponta para ${file.compatibleSince}, que não foi lançada`);
  }
  const isSecurity = file.security !== undefined;
  if (isSecurity && file.security!.trim() === "") throw new Error("security não diz o que era aceito");

  const previous = previousVersion(file.version, released);
  const first: Version = { ...version, numbers: [major, minor, 0], preview: [] };
  const breaks = compareVersions(since, previous === null ? first : parseVersion(previous)) > 0;
  if (!isSecurity && patch > 0 && breaks) throw new Error("uma correção não pode quebrar compatibilidade, a não ser por segurança");
  if (isSecurity && (patch === 0 || !breaks || file.compatibleSince !== file.version)) {
    throw new Error("security é só de uma correção que quebra a anterior, com compatibleSince nela mesma");
  }
  if (breaks && file.breaking.length === 0) throw new Error("esta versão quebra a anterior, e breaking não diz o quê");
  if (!breaks && file.breaking.length > 0) throw new Error("breaking lista quebras, mas compatibleSince diz que não há");
  return version;
}
