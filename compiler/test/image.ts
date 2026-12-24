// Lê um executável PE ou ELF de 64 bits, só o que os testes do formato precisam. Um campo fora do
// arquivo é um erro de quem o escreveu: a leitura falha.
export type Section = { name: string; address: number; size: number; offset: number; stored: number; access: string; flags: number };

// A soma que o cabeçalho de um PE traz: a das palavras de 16 bits, com o que passa somado de novo,
// mais o tamanho. O lugar dela conta como zero.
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
  readonly header: number; // da assinatura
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
  // De cada endereço que o sistema preenche, a biblioteca e a função.
  imports(): Map<number, string> {
    const found = new Map<number, string>();
    const [start, size] = this.directory(1);
    for (let entry = start; ; entry += 20) {
      const names = this.bytes.readUInt32LE(this.at(entry));
      if (names === 0) {
        if (entry + 20 !== start + size) throw new Error("o diretório de importações não termina onde diz");
        return found;
      }
      const library = this.text(this.bytes.readUInt32LE(this.at(entry + 12)));
      const addresses = this.bytes.readUInt32LE(this.at(entry + 16));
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
