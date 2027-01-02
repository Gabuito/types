// Reads a 64-bit PE or ELF executable, only what the format tests need. A field outside the
// file is an error of whoever wrote it: the read fails.
export type Section = { name: string; address: number; size: number; offset: number; stored: number; access: string; flags: number };

// The checksum that the header of a PE carries: that of the 16-bit words, with the carry added again,
// plus the size. Its own place counts as zero.
export function checksum(bytes: Buffer): number {
  const place = bytes.readUInt32LE(0x3c) + 24 + 64;
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) {
    if (i >= place && i < place + 4) continue;
    sum += bytes.readUInt16LE(i);
    sum = (sum & 0xffff) + (sum >>> 16);
  }
  return sum + bytes.length;
}

export class Pe {
  readonly sections: Section[] = [];
  readonly header: number; // from the signature
  readonly bytes: Buffer;
  constructor(bytes: Buffer) {
    this.bytes = bytes;
    this.header = bytes.readUInt32LE(0x3c);
    const count = bytes.readUInt16LE(this.header + 6);
    const first = this.header + 24 + bytes.readUInt16LE(this.header + 20);
    for (let i = 0; i < count; i++) {
      const at = first + i * 40;
      const flags = bytes.readUInt32LE(at + 36);
      this.sections.push({
        name: bytes.toString("latin1", at, at + 8).replace(/\0+$/, ""),
        size: bytes.readUInt32LE(at + 8), address: bytes.readUInt32LE(at + 12),
        stored: bytes.readUInt32LE(at + 16), offset: bytes.readUInt32LE(at + 20), flags,
        access: `${flags >>> 30 & 1 ? "r" : ""}${flags >>> 31 ? "w" : ""}${flags >>> 29 & 1 ? "x" : ""}`,
      });
    }
  }
  option(at: number): number { return this.bytes.readUInt32LE(this.header + 24 + at); }
  directory(i: number): [number, number] { return [this.option(112 + i * 8), this.option(116 + i * 8)]; }
  sectionAt(address: number): Section {
    const found = this.sections.find((s) => address >= s.address && address < s.address + s.size);
    if (!found) throw new Error(`endereço 0x${address.toString(16)} fora das seções`);
    return found;
  }
  at(address: number): number {
    const section = this.sectionAt(address);
    if (address - section.address >= section.stored) throw new Error(`endereço 0x${address.toString(16)} não está no arquivo`);
    return section.offset + address - section.address;
  }
  text(address: number): string {
    const start = this.at(address);
    return this.bytes.toString("latin1", start, this.bytes.indexOf(0, start));
  }
  // The functions of the COFF table, with their place in the code. They do not have the size, which would be
  // 18 more bytes for each in the file of every program: .pdata says where one of the program ends, and a routine of the runtime goes
  // until the next symbol, without the int3 between them. Walk.ts checks that no routine is missing.
  symbols(): Symbol[] {
    const table = this.bytes.readUInt32LE(this.header + 12);
    const count = this.bytes.readUInt32LE(this.header + 16);
    const names = table + count * 18;
    const text = this.sections.find((s) => s.name === ".text")!;
    const code = this.bytes.subarray(text.offset, text.offset + text.size);
    const pieces = frameEntries(this);
    const addresses = Array.from({ length: count }, (_, i) => this.bytes.readUInt32LE(table + i * 18 + 8));
    return Array.from({ length: count }, (_, i) => {
      const at = table + i * 18;
      if (this.bytes[at + 17] !== 0 || this.bytes.readUInt16LE(at + 14) !== 0x20) throw new Error("símbolo que não é de função");
      const name = textAt(this.bytes, names + this.bytes.readUInt32LE(at + 4));
      const address = addresses[i]!;
      let end = addresses[i + 1] ?? code.length;
      if (name.startsWith("runtime.")) {
        while (code[end - 1] === 0xcc) end--;
      } else { // the start can be a piece of its own: see windowsEntries
        let piece = pieces.findIndex((one) => one.start === text.address + address);
        if (piece < 0) throw new Error(`${name} sem lugar em .pdata`);
        while (pieces[piece + 1]?.start === pieces[piece]!.end && !addresses.includes(pieces[piece]!.end - text.address)) piece++;
        end = pieces[piece]!.end - text.address;
      }
      return { name, address, size: end - address };
    });
  }
  // For each address that the system fills in, the library and the function.
  imports(): Map<number, string> {
    const found = new Map<number, string>();
    const [start, size] = this.directory(1);
    for (let entry = start; ; entry += 20) {
      const addresses = this.bytes.readUInt32LE(this.at(entry + 16));
      // Without room for the second list, the system reads the names from the first.
      const names = this.bytes.readUInt32LE(this.at(entry)) || addresses;
      if (names === 0) {
        if (entry + 20 !== start + size) throw new Error("o diretório de importações não termina onde diz");
        return found;
      }
      const library = this.text(this.bytes.readUInt32LE(this.at(entry + 12)));
      for (let i = 0; ; i += 8) {
        const name = this.bytes.readBigUInt64LE(this.at(names + i));
        if (name !== this.bytes.readBigUInt64LE(this.at(addresses + i))) throw new Error("as duas listas de importações diferem");
        if (name === 0n) break;
        if (name % 2n !== 0n) throw new Error("nome de importação em endereço ímpar");
        found.set(addresses + i, `${library} ${this.text(Number(name) + 2)}`);
      }
    }
  }
}

export function elfSegments(bytes: Buffer): (Section & { kind: number })[] {
  const start = Number(bytes.readBigUInt64LE(32));
  return Array.from({ length: bytes.readUInt16LE(56) }, (_, i) => {
    const at = start + i * bytes.readUInt16LE(54);
    const flags = bytes.readUInt32LE(at + 4);
    const word = (offset: number) => Number(bytes.readBigUInt64LE(at + offset));
    return { name: String(i), kind: bytes.readUInt32LE(at), offset: word(8), address: word(16), stored: word(32), size: word(40), flags,
      access: `${flags & 4 ? "r" : ""}${flags & 2 ? "w" : ""}${flags & 1 ? "x" : ""}` };
  });
}

export interface Symbol { name: string; address: number; size: number }
const textAt = (bytes: Buffer, at: number): string => bytes.toString("utf8", at, bytes.indexOf(0, at));

export function elfSections(bytes: Buffer): { name: string; kind: number; address: number; offset: number; size: number; link: number }[] {
  const start = Number(bytes.readBigUInt64LE(40));
  const at = (i: number) => start + i * bytes.readUInt16LE(58);
  const names = Number(bytes.readBigUInt64LE(at(bytes.readUInt16LE(62)) + 24));
  return Array.from({ length: bytes.readUInt16LE(60) }, (_, i) => {
    const word = (offset: number) => Number(bytes.readBigUInt64LE(at(i) + offset));
    return { name: textAt(bytes, names + bytes.readUInt32LE(at(i))), kind: bytes.readUInt32LE(at(i) + 4), address: word(16), offset: word(24), size: word(32), link: bytes.readUInt32LE(at(i) + 40) };
  });
}

// The functions, with their place in the code.
export function elfSymbols(bytes: Buffer): Symbol[] {
  const sections = elfSections(bytes);
  const table = sections.find((one) => one.kind === 2)!;
  const names = sections[table.link]!.offset;
  return Array.from({ length: table.size / 24 - 1 }, (_, i) => {
    const at = table.offset + 24 + i * 24;
    if (bytes[at + 4]! % 16 !== 2) throw new Error("símbolo que não é de função");
    const address = Number(bytes.readBigUInt64LE(at + 8)) - sections[bytes.readUInt16LE(at + 6)]!.address;
    return { name: textAt(bytes, names + bytes.readUInt32LE(at)), address, size: Number(bytes.readBigUInt64LE(at + 16)) };
  });
}

// .pdata: each piece of code and where what it says about the stack is.
export function frameEntries(pe: Pe): { start: number; end: number; info: number }[] {
  const [start, size] = pe.directory(3);
  return Array.from({ length: size / 12 }, (_, i) => {
    const at = pe.at(start + i * 12);
    return { start: pe.bytes.readUInt32LE(at), end: pe.bytes.readUInt32LE(at + 4), info: pe.bytes.readUInt32LE(at + 8) };
  });
}
