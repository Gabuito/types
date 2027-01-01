// Runs the `types` for Linux inside a page: an interpreter of x86-64, compiled to WebAssembly by
// build.ts. It knows the instructions that the compiler and the runtime of Types use, and stops at any
// other. An address of the program is the same address in the memory of the WebAssembly module, and
// nothing outside of that memory can be reached. system.ts puts the program there and answers what it
// asks from the system. The memory:
//
//   0          what this file itself uses
//   0x400000   the program
//   0x1000000  the end of the stack, which starts at 0x1800000
//   0x1800000  what the program asks from the system
typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef unsigned long long u64;
typedef signed char i8;
typedef short i16;
typedef int i32;
typedef long long i64;
typedef u64 __attribute__((aligned(1), may_alias)) near64;
typedef u32 __attribute__((aligned(1), may_alias)) near32;
typedef u16 __attribute__((aligned(1), may_alias)) near16;
typedef union { u64 q[2]; u32 d[4]; u8 b[16]; double f[2]; float s[4]; } Wide;

#define EXPORT(name) __attribute__((export_name(#name)))
#define INLINE static inline __attribute__((always_inline))
#define M8(a) (*(u8 *)(u32)(a))
#define M16(a) (*(near16 *)(u32)(a))
#define M32(a) (*(near32 *)(u32)(a))
#define M64(a) (*(near64 *)(u32)(a))

// What run returns: the numbers of `stops`, in system.ts.
enum { MORE, EXIT, UNKNOWN, TRAP, ADDRESS, STACK };
enum { AX, CX, DX, BX, SP, BP, SI, DI };
enum { ADD, OR, ADC, SBB, AND, SUB, XOR, CMP }; // the order of the opcodes
enum { STACK_END = 0x1100000 };                 // 1 MB is left for the frame of the last function

__attribute__((import_module("system"), import_name("call")))
extern i64 systemCall(i64, i64, i64, i64, i64, i64, i64);

static u64 R[16];
static Wide V[16];
static u64 threadBase;
static u32 ip;
// The flags. Zero and sign come from the last result, sign-extended, and so does parity, except after a
// comparison of numbers with a point, where it is `unordered`.
static u8 carry, overflow, compared, unordered;
static i64 last;

EXPORT(registers) u32 registers(void) { return (u32)R; }
EXPORT(start) void start(u32 address) { ip = address; }
EXPORT(place) u32 place(void) { return ip; }
EXPORT(setThread) void setThread(u32 address) { threadBase = address; }

// ---------------------------------------------------------------- values of z bytes

INLINE i64 withSign(u64 v, int z) { return z == 8 ? (i64)v : z == 4 ? (i32)v : z == 2 ? (i16)v : (i8)v; }
INLINE u64 withZeros(u64 v, int z) { return z == 8 ? v : z == 4 ? (u32)v : z == 2 ? (u16)v : (u8)v; }
INLINE u64 load(u32 a, int z) { return z == 8 ? M64(a) : z == 4 ? M32(a) : z == 2 ? M16(a) : M8(a); }
INLINE void store(u32 a, int z, u64 v) {
  if (z == 8) M64(a) = v;
  else if (z == 4) M32(a) = (u32)v;
  else if (z == 2) M16(a) = (u16)v;
  else M8(a) = (u8)v;
}
// Without a REX prefix, the bytes 4 to 7 are ah, ch, dh and bh.
INLINE u64 get(int r, int z, int rex) {
  return z == 1 && !rex && r >= 4 && r < 8 ? (u8)(R[r - 4] >> 8) : withZeros(R[r], z);
}
INLINE void set(int r, int z, u64 v, int rex) {
  if (z >= 4) R[r] = withZeros(v, z);
  else if (z == 2) R[r] = (R[r] & ~0xffffull) | (u16)v;
  else if (!rex && r >= 4 && r < 8) R[r - 4] = (R[r - 4] & ~0xff00ull) | (u64)(u8)v << 8;
  else R[r] = (R[r] & ~0xffull) | (u8)v;
}
INLINE void push(u64 v) { R[SP] -= 8; M64(R[SP]) = v; }
INLINE u64 pop(void) { u64 v = M64(R[SP]); R[SP] += 8; return v; }

// The constant at *p, of z bytes, and of 4 in an instruction of 8.
INLINE i64 constant(u32 *p, int z) {
  u32 at = *p;
  *p += z == 8 ? 4 : z;
  return withSign(load(at, z == 8 ? 4 : z), z == 8 ? 4 : z);
}

// ---------------------------------------------------------------- integers

INLINE u64 calculate(int op, int z, u64 a, u64 b) {
  u64 r;
  int c = carry;
  a = withZeros(a, z), b = withZeros(b, z);
  carry = overflow = compared = 0;
  switch (op) {
    case OR: r = a | b; break;
    case AND: r = a & b; break;
    case XOR: r = a ^ b; break;
    case ADD: case ADC:
      c = op == ADC && c;
      r = withZeros(a + b + c, z);
      carry = r < a || (c && r == a);
      overflow = withSign((a ^ r) & (b ^ r), z) < 0;
      break;
    default:
      c = op == SBB && c;
      r = withZeros(a - b - c, z);
      carry = a < b || (c && a == b);
      overflow = withSign((a ^ b) & (a ^ r), z) < 0;
  }
  last = withSign(r, z);
  return r;
}

static int parity(void) { return compared ? unordered : !(__builtin_popcount((u8)last) & 1); }
INLINE int holds(int condition) {
  int less = (last < 0) != overflow, yes;
  switch (condition >> 1) {
    case 0: yes = overflow; break;
    case 1: yes = carry; break;
    case 2: yes = last == 0; break;
    case 3: yes = carry || last == 0; break;
    case 4: yes = last < 0; break;
    case 5: yes = parity(); break;
    case 6: yes = less; break;
    default: yes = last == 0 || less;
  }
  return yes ^ (condition & 1);
}

static u64 shift(int op, int z, u64 a, u32 n) {
  u32 bits = z * 8;
  u64 r;
  n &= z == 8 ? 63 : 31, a = withZeros(a, z);
  if (n == 0) return a;
  if (op < 2) { // rol, ror: the last result stays
    n %= bits;
    if (op) n = (bits - n) % bits;
    r = n ? withZeros(a << n | a >> (bits - n), z) : a;
    carry = op ? r >> (bits - 1) : r & 1;
    overflow = op ? (r >> (bits - 1) ^ r >> (bits - 2)) & 1 : (r >> (bits - 1)) ^ carry;
    return r;
  }
  compared = 0;
  if (op == 5) { // shr
    r = n >= bits ? 0 : a >> n;
    carry = n <= bits && (a >> (n - 1)) & 1;
    overflow = a >> (bits - 1);
  } else if (op == 7) { // sar
    i64 whole = withSign(a, z);
    r = withZeros(whole >> n, z), carry = (whole >> (n - 1)) & 1, overflow = 0;
  } else { // shl
    r = n >= bits ? 0 : withZeros(a << n, z);
    carry = n <= bits && (a >> (bits - n)) & 1;
    overflow = (r >> (bits - 1)) ^ carry;
  }
  last = withSign(r, z);
  return r;
}

static u64 highOf(u64 a, u64 b) {
  u64 low = (u32)a, high = a >> 32, c = (u32)b, d = b >> 32;
  u64 t = high * c + (low * c >> 32);
  return high * d + (t >> 32) + (low * d + (u32)t >> 32);
}
static i64 signedHighOf(i64 a, i64 b) { return highOf(a, b) - (a < 0 ? b : 0) - (b < 0 ? a : 0); }

static i64 multiply(i64 a, i64 b, int z) {
  i64 r = (u64)a * (u64)b;
  carry = overflow = z == 8 ? signedHighOf(a, b) != r >> 63 : r != withSign(r, z);
  return r;
}

// dx:ax by d, or ah:al. 0 if the processor would refuse.
static int divide(u64 d, int z, int sign) {
  u64 high = withZeros(R[z == 1 ? AX : DX], z), low = withZeros(R[AX], z), q, rest;
  if (z == 1) high = (u8)(R[AX] >> 8);
  if (d == 0) return 0;
  if (z < 8 && sign) {
    i64 whole = withSign(high << (z * 8) | low, z * 2), by = withSign(d, z);
    if (whole == (-9223372036854775807ll - 1) && by == -1) return 0;
    q = whole / by, rest = whole % by;
    if ((i64)q != withSign(q, z)) return 0;
  } else if (z < 8) {
    u64 whole = high << (z * 8) | low;
    q = whole / d, rest = whole % d;
    if (q >> (z * 8)) return 0;
  } else if (sign) {
    i64 whole = low, by = d;
    if ((i64)high != whole >> 63 || (by == -1 && low == 1ull << 63)) return 0; // no program of Types has more
    q = whole / by, rest = whole % by;
  } else if (high == 0) {
    q = low / d, rest = low % d;
  } else {
    if (high >= d) return 0;
    q = 0, rest = high;
    for (int i = 63; i >= 0; i--) {
      u64 out = rest >> 63;
      rest = rest << 1 | (low >> i & 1);
      if (out || rest >= d) rest -= d, q |= 1ull << i;
    }
  }
  if (z == 1) set(AX, 2, (u8)q | (u8)rest << 8, 1);
  else set(AX, z, q, 1), set(DX, z, rest, 1);
  return 1;
}

static u32 crc32(u32 crc, u64 v, int z) {
  for (int i = 0; i < z * 8; i++) crc = crc >> 1 ^ (((crc ^ v >> i) & 1) ? 0x82f63b78 : 0);
  return crc;
}

// movs, cmps, stos, lods and scas. The comparisons repeat while equal, or while different.
static void string(int op, int z, int repeats, int whileEqual) {
  for (u64 left = repeats ? R[CX] : 1; left; left--) {
    if (op == 0xa4) store(R[DI], z, load(R[SI], z));
    else if (op == 0xaa) store(R[DI], z, R[AX]);
    else if (op == 0xac) set(AX, z, load(R[SI], z), 1);
    else calculate(CMP, z, op == 0xa6 ? load(R[SI], z) : R[AX], load(R[DI], z));
    if (op != 0xaa && op != 0xae) R[SI] += z;
    if (op != 0xac) R[DI] += z;
    if (repeats) R[CX]--;
    if ((op == 0xa6 || op == 0xae) && repeats && (last == 0) != whileEqual) return;
  }
}

// ---------------------------------------------------------------- numbers with a point, and 16 bytes at once

#define ARITHMETIC(name, type, root)                                                                          \
  static type name(int op, type a, type b) {                                                                  \
    switch (op) {                                                                                             \
      case 0x51: return root(b);                                                                              \
      case 0x58: return a + b;                                                                                \
      case 0x59: return a * b;                                                                                \
      case 0x5c: return a - b;                                                                                \
      case 0x5d: return a < b ? a : b;                                                                        \
      case 0x5e: return a / b;                                                                                \
      default: return a > b ? a : b;                                                                          \
    }                                                                                                         \
  }
ARITHMETIC(arithmetic64, double, __builtin_sqrt)
ARITHMETIC(arithmetic32, float, __builtin_sqrtf)

static u64 toInteger(double v, int z) {
  if (z == 8) return v >= -0x1p63 && v < 0x1p63 ? (u64)(i64)v : 1ull << 63;
  return v > -0x1p31 - 1 && v < 0x1p31 ? (u32)(i32)v : 1u << 31;
}
static void compare(double a, double b) {
  compared = 1, overflow = 0, unordered = a != a || b != b;
  carry = unordered || a < b;
  last = !unordered && a != b;
}

#define EACH(n) for (int i = 0; i < (n); i++)
// 0 if the instruction is not known.
static int packed(int op, Wide *to, Wide y) {
  Wide x = *to, r = x;
  switch (op) {
    case 0x54: case 0xdb: EACH(2) r.q[i] = x.q[i] & y.q[i]; break;
    case 0x55: case 0xdf: EACH(2) r.q[i] = ~x.q[i] & y.q[i]; break;
    case 0x56: case 0xeb: EACH(2) r.q[i] = x.q[i] | y.q[i]; break;
    case 0x57: case 0xef: EACH(2) r.q[i] = x.q[i] ^ y.q[i]; break;
    case 0x60: EACH(8) r.b[2 * i] = x.b[i], r.b[2 * i + 1] = y.b[i]; break;
    case 0x62: EACH(2) r.d[2 * i] = x.d[i], r.d[2 * i + 1] = y.d[i]; break;
    case 0x64: EACH(16) r.b[i] = (i8)x.b[i] > (i8)y.b[i] ? 255 : 0; break;
    case 0x6c: r.q[1] = y.q[0]; break;
    case 0x74: EACH(16) r.b[i] = x.b[i] == y.b[i] ? 255 : 0; break;
    case 0x76: EACH(4) r.d[i] = x.d[i] == y.d[i] ? ~0u : 0; break;
    case 0xd4: EACH(2) r.q[i] = x.q[i] + y.q[i]; break;
    case 0xda: EACH(16) r.b[i] = x.b[i] < y.b[i] ? x.b[i] : y.b[i]; break;
    case 0xf8: EACH(16) r.b[i] = x.b[i] - y.b[i]; break;
    case 0xfc: EACH(16) r.b[i] = x.b[i] + y.b[i]; break;
    default: return 0;
  }
  *to = r;
  return 1;
}

// ---------------------------------------------------------------- instructions

// The operand in a register or in memory. `after` = the bytes of the constant that follows it, because an
// address may count from the end of the instruction.
#define OPERAND(after)                                                                                        \
  do {                                                                                                        \
    u8 form = M8(p++);                                                                                        \
    inRegister = form >= 0xc0, g = (form >> 3 & 7) | (rex & 4) << 1, m = (form & 7) | (rex & 1) << 3;         \
    if (inRegister) break;                                                                                    \
    whole = 0;                                                                                                \
    int base = form & 7;                                                                                      \
    if (base == 4) {                                                                                          \
      u8 parts = M8(p++);                                                                                     \
      int index = (parts >> 3 & 7) | (rex & 2) << 2;                                                          \
      base = parts & 7;                                                                                       \
      if (index != 4) whole = R[index] << (parts >> 6);                                                       \
      if (base == 5 && form < 0x40) whole += constant(&p, 4);                                                 \
      else whole += R[base | (rex & 1) << 3];                                                                 \
    } else if (base == 5 && form < 0x40) {                                                                    \
      whole = constant(&p, 4);                                                                                \
      whole += p + (after);                                                                                   \
    } else whole = R[m];                                                                                      \
    if (form >> 6) whole += constant(&p, form >> 6 == 1 ? 1 : 4);                                             \
    at = (u32)(whole + segment);                                                                              \
  } while (0)
#define PLACE(after)                                                                                          \
  do {                                                                                                        \
    OPERAND(after);                                                                                           \
    if (!inRegister && (whole + segment) >> 32) return ip = from, ADDRESS;                                    \
  } while (0)
#define VALUE(z) (inRegister ? get(m, z, rex) : load(at, z))
#define WIDE(i) (inRegister ? V[m].q[i] : M64(at + 8 * (i)))
#define SCALAR (inRegister ? V[m].q[0] : f2 || o66 ? M64(at) : M32(at))
#define KNOWN(condition) do { if (!(condition)) return ip = from, UNKNOWN; } while (0)
#define CALL(target)                                                                                          \
  do {                                                                                                        \
    u32 to = (target);                                                                                        \
    push(p);                                                                                                  \
    p = to;                                                                                                   \
    if (R[SP] < STACK_END) return ip = from, STACK;                                                           \
  } while (0)

INLINE void put(int inRegister, int m, u32 at, int z, u64 v, int rex) {
  if (inRegister) set(m, z, v, rex);
  else store(at, z, v);
}
#define PUT(z, v) put(inRegister, m, at, z, v, rex)

EXPORT(run) int run(u32 limit) {
  u32 p = ip;
  for (; limit; limit--) {
    u32 from = p, at = 0;
    int o66 = 0, f2 = 0, f3 = 0, rex = 0, inRegister = 0, g = 0, m = 0;
    u64 segment = 0, whole = 0, v;
    u8 op;
    for (;;) { // prefixes. One thread only, so `lock` changes nothing
      op = M8(p++);
      if (op == 0x66) o66 = 1;
      else if (op == 0xf2) f2 = 1;
      else if (op == 0xf3) f3 = 1;
      else if (op == 0x64) segment = threadBase;
      else if (op != 0xf0 && op != 0x2e && op != 0x3e) break;
    }
    if (op >> 4 == 4) rex = op, op = M8(p++);
    int z = rex & 8 ? 8 : o66 ? 2 : 4, low = op & 7, r = low | (rex & 1) << 3;

    if (op < 0x40 && low < 6) {
      int which = op >> 3;
      if (!(low & 1)) z = 1;
      if (low >= 4) {
        v = calculate(which, z, R[AX], constant(&p, z));
        if (which != CMP) set(AX, z, v, 1);
        continue;
      }
      PLACE(0);
      if (low < 2) {
        v = calculate(which, z, VALUE(z), get(g, z, rex));
        if (which != CMP) PUT(z, v);
      } else {
        v = calculate(which, z, get(g, z, rex), VALUE(z));
        if (which != CMP) set(g, z, v, rex);
      }
      continue;
    }
    switch (op) {
      case 0x50 ... 0x57: push(R[r]); break;
      case 0x58 ... 0x5f: R[r] = pop(); break;
      case 0x63: PLACE(0); set(g, z, withSign(VALUE(4), 4), rex); break;
      case 0x68: push(constant(&p, 4)); break;
      case 0x6a: push(constant(&p, 1)); break;
      case 0x69: case 0x6b: {
        int size = op == 0x6b ? 1 : z == 2 ? 2 : 4;
        PLACE(size);
        v = withSign(VALUE(z), z);
        set(g, z, multiply(v, constant(&p, size), z), rex);
        break;
      }
      case 0x70 ... 0x7f: v = constant(&p, 1); if (holds(op & 15)) p += v; break;
      case 0x80: z = 1; // falls through
      case 0x81: case 0x83: {
        int size = op != 0x81 ? 1 : z == 2 ? 2 : 4;
        PLACE(size);
        v = calculate(g & 7, z, VALUE(z), constant(&p, size));
        if ((g & 7) != CMP) PUT(z, v);
        break;
      }
      case 0x84: z = 1; // falls through
      case 0x85: PLACE(0); calculate(AND, z, VALUE(z), get(g, z, rex)); break;
      case 0x86: z = 1; // falls through
      case 0x87: {
        PLACE(0);
        u64 other = get(g, z, rex);
        v = VALUE(z);
        PUT(z, other);
        set(g, z, v, rex);
        break;
      }
      case 0x88: z = 1; // falls through
      case 0x89: PLACE(0); PUT(z, get(g, z, rex)); break;
      case 0x8a: z = 1; // falls through
      case 0x8b: PLACE(0); set(g, z, VALUE(z), rex); break;
      case 0x8d: OPERAND(0); set(g, z, whole, rex); break;
      case 0x8f: v = pop(); PLACE(0); PUT(8, v); break;
      case 0x90 ... 0x97:
        if (r == AX) break; // nop, pause
        v = get(AX, z, 1);
        set(AX, z, get(r, z, 1), 1);
        set(r, z, v, 1);
        break;
      case 0x98: set(AX, z, withSign(R[AX], z / 2), 1); break;
      case 0x99: set(DX, z, withSign(R[AX], z) >> 63, 1); break;
      case 0xa4 ... 0xa7: case 0xaa ... 0xaf: string(op & 0xfe, op & 1 ? z : 1, f2 || f3, f3); break;
      case 0xa8: z = 1; // falls through
      case 0xa9: calculate(AND, z, R[AX], constant(&p, z)); break;
      case 0xb0 ... 0xb7: set(r, 1, M8(p++), rex); break;
      case 0xb8 ... 0xbf: set(r, z, load(p, z), 1); p += z; break;
      case 0xc0: case 0xd0: case 0xd2: z = 1; // falls through
      case 0xc1: case 0xd1: case 0xd3: {
        PLACE(op < 0xd0);
        KNOWN((g & 7) != 2 && (g & 7) != 3); // rcl, rcr
        u32 count = op < 0xd0 ? M8(p++) : op < 0xd2 ? 1 : (u8)R[CX];
        PUT(z, shift(g & 7, z, VALUE(z), count));
        break;
      }
      case 0xc2: v = M16(p); p = pop(); R[SP] += v; break;
      case 0xc3: p = pop(); break;
      case 0xc6: z = 1; // falls through
      case 0xc7: PLACE(z == 8 ? 4 : z); PUT(z, constant(&p, z)); break;
      case 0xc9: R[SP] = R[BP]; R[BP] = pop(); break;
      case 0xcc: return ip = from, TRAP;
      case 0xe3: v = constant(&p, 1); if (R[CX] == 0) p += v; break;
      case 0xe8: v = constant(&p, 4); CALL(p + v); break;
      case 0xe9: v = constant(&p, 4); p += v; break;
      case 0xeb: v = constant(&p, 1); p += v; break;
      case 0xf5: carry = !carry; break;
      case 0xf8: carry = 0; break;
      case 0xf9: carry = 1; break;
      case 0xfc: break; // cld
      case 0xf6: z = 1; // falls through
      case 0xf7: {
        int which = M8(p) >> 3 & 7;
        PLACE(which > 1 ? 0 : z == 8 ? 4 : z);
        v = VALUE(z);
        if (which < 2) calculate(AND, z, v, constant(&p, z));
        else if (which == 2) PUT(z, ~v);
        else if (which == 3) PUT(z, calculate(SUB, z, 0, v));
        else if (which > 5) KNOWN(divide(v, z, which == 7));
        else {
          u64 a = which == 4 ? withZeros(R[AX], z) : (u64)withSign(R[AX], z), b = which == 4 ? v : (u64)withSign(v, z);
          u64 product = a * b, high = z < 8 ? product >> (z * 8) : which == 4 ? highOf(a, b) : (u64)signedHighOf(a, b);
          if (z == 1) set(AX, 2, product, 1);
          else set(AX, z, product, 1), set(DX, z, high, 1);
          carry = overflow = which == 4 ? withZeros(high, z) != 0 : withSign(high, z) != withSign(product, z) >> 63;
        }
        break;
      }
      case 0xfe: z = 1; // falls through
      case 0xff: {
        PLACE(0);
        int which = g & 7, kept = carry;
        if (which < 2) {
          v = calculate(which ? SUB : ADD, z, VALUE(z), 1);
          carry = kept;
          PUT(z, v);
        } else if (which == 2) CALL(VALUE(8));
        else if (which == 4) p = VALUE(8);
        else {
          KNOWN(which == 6);
          push(VALUE(8));
        }
        break;
      }
      case 0x0f:
        op = M8(p++), r = (op & 7) | (rex & 1) << 3;
        switch (op) {
          case 0x05:
            R[CX] = ip = p;
            v = systemCall(R[AX], R[DI], R[SI], R[DX], R[10], R[8], R[9]);
            if (R[AX] == 60 || R[AX] == 231) return EXIT;
            R[AX] = v;
            break;
          case 0x0b: return ip = from, TRAP;
          case 0x0d: case 0x18: case 0x1e: case 0x1f: OPERAND(0); break; // nop and hints
          case 0xa2: v = (u32)R[AX]; R[AX] = R[BX] = R[DX] = 0; R[CX] = v == 1 ? 1 << 20 : 0; break; // SSE 4.2
          case 0xae: PLACE(0); KNOWN(inRegister); break; // fences
          case 0x38:
            op = M8(p++);
            KNOWN(f2 && op >> 1 == 0x78);
            PLACE(0);
            R[g] = op & 1 ? crc32(R[g], VALUE(z), z) : crc32(R[g], VALUE(1), 1);
            break;
          case 0x40 ... 0x4f: PLACE(0); v = VALUE(z); set(g, z, holds(op & 15) ? v : R[g], 1); break;
          case 0x80 ... 0x8f: v = constant(&p, 4); if (holds(op & 15)) p += v; break;
          case 0x90 ... 0x9f: PLACE(0); PUT(1, holds(op & 15)); break;
          case 0xaf: PLACE(0); set(g, z, multiply(withSign(VALUE(z), z), withSign(R[g], z), z), 1); break;
          case 0xb6: case 0xb7: PLACE(0); set(g, z, VALUE((op & 1) + 1), 1); break;
          case 0xbe: case 0xbf: PLACE(0); set(g, z, withSign(VALUE((op & 1) + 1), (op & 1) + 1), 1); break;
          case 0xa3: case 0xab: case 0xb3: case 0xbb: case 0xba: { // bt, bts, btr, btc
            PLACE(op == 0xba);
            int which = op == 0xba ? g & 3 : op >> 3 & 3;
            u64 bit = op == 0xba ? M8(p++) : R[g];
            if (!inRegister && op != 0xba) at += (withSign(bit, z) >> (z == 8 ? 6 : z == 4 ? 5 : 4)) * z;
            bit &= z * 8 - 1, v = VALUE(z), carry = v >> bit & 1;
            if (which) PUT(z, which == 1 ? v | 1ull << bit : which == 2 ? v & ~(1ull << bit) : v ^ 1ull << bit);
            break;
          }
          case 0xb0: z = 1; // falls through
          case 0xb1:
            PLACE(0);
            v = VALUE(z);
            calculate(CMP, z, R[AX], v);
            if (last == 0) PUT(z, get(g, z, rex));
            else set(AX, z, v, 1);
            break;
          case 0xc0: z = 1; // falls through
          case 0xc1: {
            PLACE(0);
            v = VALUE(z);
            u64 sum = calculate(ADD, z, v, get(g, z, rex));
            set(g, z, v, rex);
            PUT(z, sum);
            break;
          }
          case 0xbc: case 0xbd:
            PLACE(0);
            v = VALUE(z), last = v != 0, compared = 0;
            if (v) set(g, z, op == 0xbc ? __builtin_ctzll(v) : 63 - __builtin_clzll(v), 1);
            break;
          case 0xc8 ... 0xcf: R[r] = z == 8 ? __builtin_bswap64(R[r]) : __builtin_bswap32(R[r]); break;

          case 0x10: case 0x28: case 0x6f:
            PLACE(0);
            KNOWN(op != 0x6f || o66 || f3);
            if (op == 0x10 && (f2 || f3)) {
              if (!inRegister) V[g].q[0] = SCALAR, V[g].q[1] = 0;
              else if (f2) V[g].q[0] = V[m].q[0];
              else V[g].d[0] = V[m].d[0];
            } else v = WIDE(0), V[g].q[1] = WIDE(1), V[g].q[0] = v;
            break;
          case 0x11: case 0x29: case 0x7f:
            PLACE(0);
            KNOWN(op != 0x7f || o66 || f3);
            if (op == 0x11 && f2) *(inRegister ? &V[m].q[0] : &M64(at)) = V[g].q[0];
            else if (op == 0x11 && f3) *(inRegister ? &V[m].d[0] : &M32(at)) = V[g].d[0];
            else if (inRegister) V[m] = V[g];
            else M64(at) = V[g].q[0], M64(at + 8) = V[g].q[1];
            break;
          case 0x2a:
            PLACE(0);
            KNOWN(f2 || f3);
            if (f2) V[g].f[0] = withSign(VALUE(z), z);
            else V[g].s[0] = withSign(VALUE(z), z);
            break;
          case 0x2c: case 0x2e: case 0x2f: case 0x51: case 0x58 ... 0x5a: case 0x5c ... 0x5f: {
            PLACE(0);
            Wide y = {{SCALAR, 0}};
            int compares = op == 0x2e || op == 0x2f, twice = compares ? o66 : f2;
            KNOWN(compares || f2 || f3);
            double value = twice ? y.f[0] : y.s[0];
            if (op == 0x2c) R[g] = toInteger(value, z);
            else if (compares) compare(twice ? V[g].f[0] : V[g].s[0], value);
            else if (op == 0x5a && twice) V[g].s[0] = value;
            else if (op == 0x5a) V[g].f[0] = value;
            else if (twice) V[g].f[0] = arithmetic64(op, V[g].f[0], y.f[0]);
            else V[g].s[0] = arithmetic32(op, V[g].s[0], y.s[0]);
            break;
          }
          case 0x6e: PLACE(0); V[g].q[0] = VALUE(rex & 8 ? 8 : 4); V[g].q[1] = 0; break;
          case 0x7e:
            PLACE(0);
            if (f3) v = WIDE(0), V[g].q[0] = v, V[g].q[1] = 0;
            else PUT(rex & 8 ? 8 : 4, V[g].q[0]);
            break;
          case 0xd6:
            PLACE(0);
            if (inRegister) V[m].q[0] = V[g].q[0], V[m].q[1] = 0;
            else M64(at) = V[g].q[0];
            break;
          case 0x70: {
            PLACE(1);
            KNOWN(o66);
            Wide y = {{WIDE(0), WIDE(1)}};
            u32 order = M8(p++);
            EACH(4) V[g].d[i] = y.d[order >> 2 * i & 3];
            break;
          }
          case 0x72: case 0x73: {
            PLACE(1);
            int left = (g & 7) == 6;
            KNOWN(o66 && inRegister && (left || (g & 7) == 2));
            u32 count = M8(p++);
            if (op == 0x72) EACH(4) V[m].d[i] = count > 31 ? 0 : left ? V[m].d[i] << count : V[m].d[i] >> count;
            else EACH(2) V[m].q[i] = count > 63 ? 0 : left ? V[m].q[i] << count : V[m].q[i] >> count;
            break;
          }
          case 0x50: case 0xd7:
            PLACE(0);
            KNOWN(o66 && inRegister);
            v = op == 0x50 ? V[m].q[0] >> 63 | V[m].q[1] >> 63 << 1 : 0;
            if (op == 0xd7) EACH(16) v |= (u64)(V[m].b[i] >> 7) << i;
            R[g] = v;
            break;
          default: {
            PLACE(0);
            Wide y = {{WIDE(0), WIDE(1)}};
            KNOWN((o66 || op < 0x60) && packed(op, &V[g], y));
          }
        }
        break;
      default: KNOWN(0);
    }
  }
  ip = p;
  return MORE;
}
