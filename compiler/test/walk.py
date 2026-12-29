# Anda por um programa da Types, uma instrução por vez, e em cada lugar pede ao gdb o caminho de volta até o começo. O que
# ele responde tem de ser o que as chamadas deixaram: endereço de volta, rsp e registradores, e um nome em cada função.
# O mesmo que walk.c faz no Windows. Uso, por walk.ts:
#   gdb -q -batch -ex 'set $entrada="arquivo"' -ex 'set $limite=20000' -ex 'set $programa=0' -ex 'set $fins="0"' -x walk.py programa
import struct

import gdb

for setting in ["pagination off", "confirm off", "backtrace past-main on", "disable-randomization on"]:
    gdb.execute("set " + setting)
REGISTERS = "rbx rbp rsi rdi r12 r13 r14 r15".split()
MASK = 2**64 - 1
given = {name: gdb.convenience_variable(name) for name in ["entrada", "limite", "programa", "fins"]}
ends = {int(one) for one in given["fins"].string().split(",")}
limit, program = int(given["limite"]), int(given["programa"])
gdb.execute("starti < " + given["entrada"].string() + " > /dev/null 2> /dev/null", to_string=True)
inferior = gdb.selected_inferior()
ending = False  # a partir de uma rotina que encerra o processo, os registradores de quem chamou não existem mais
calls = []  # endereço de volta, onde ele está, registradores e se a função é do programa
steps = frames = bad = 0
seen = set()


def read(frame, name):
    return int(frame.read_register(name)) & MASK


def complain(what, pc, level):
    global bad
    bad += 1
    print(f"{what} em {pc:x}, nível {level}")


def check(frame, pc):
    global frames
    for level, (back, place, registers, ours) in enumerate(reversed(calls[-24:])):
        if frame.name() is None:
            return complain("função sem nome", pc, level)
        frame = frame.older()
        frames += 1
        if frame is None or frame.pc() != back or read(frame, "rsp") != place + 8:
            return complain("caminho errado", pc, level)
        if ours and not ending and any(read(frame, name) != registers[name] for name in REGISTERS):
            return complain("registrador errado", pc, level)


while steps < limit and bad < 8:
    frame = gdb.newest_frame()
    pc = frame.pc()
    steps += 1
    ending = ending or pc in ends
    if pc not in seen or steps % 7 == 0:
        seen.add(pc)
        check(frame, pc)
    code = inferior.read_memory(pc, 3).tobytes()
    is_call = code[0] == 0xE8 or (code[0] == 0xFF and code[1] >> 3 & 7 == 2) or (code[:2] == b"\x41\xff" and code[2] >> 3 & 7 == 2)
    before = {name: read(frame, name) for name in REGISTERS} if is_call else None
    gdb.execute("stepi", to_string=True)
    if not inferior.threads():
        break
    top = read(gdb.newest_frame(), "rsp")
    if is_call:
        back = struct.unpack("<Q", inferior.read_memory(top, 8).tobytes())[0]
        calls.append((back, top, before, pc >= program))
    while calls and top > calls[-1][1]:
        calls.pop()
print(f"{steps} instruções, {len(seen)} lugares, {frames} voltas, {bad} erros")
if inferior.threads():
    gdb.execute("kill", to_string=True)
