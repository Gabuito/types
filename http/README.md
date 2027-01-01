# Proofs of the HTTP milestone

Programs that check and measure a server written in Types, with the rules of [docs/marco-http.md](../docs/marco-http.md).
They run only on Linux, and none is part of `node tools/validate.ts`. The milestone only counts with several threads, in Types-5:
until then, the results are intermediate.

| File | What it does |
| --- | --- |
| `servers/types/main.ty` | The server of the loads of the milestone |
| `safety.ts` | Slow connections, full memory, limits, files, smuggling behind nginx and HAProxy, and duration |
| `differ.ts` | Compares the reader of `std/http` with Hyper and llhttp on random inputs |
| `speed.ts` | Throughput, latency and memory in the loads of the milestone, against Express and the minimal server in C |
| `servers/express/`, `servers/minimal/` | The other servers of `speed.ts`. The minimal one returns ready bytes and only gives the ceiling of the machine |
| `tools/` | The clients of `safety.ts` and the comparator of `differ.ts`, in Rust. `vendor.sh` downloads llhttp and checks the sums |

The responses to each input are in `compiler/test/http.ts`, which is part of the validation.

```sh
node http/safety.ts                      # one hour; --only GROUP,GROUP and --seconds N shorten it
node http/differ.ts --count 100000000    # about three minutes with three processes
node http/speed.ts                       # almost eight hours; --rounds, --seconds and --warm shorten it
```

`speed.ts` needs oha 1.17.0 (`cargo install oha --version 1.17.0 --locked`), Node 26 and a machine with four
cores and nothing else running. By a decision of the owner of the project, the comparison with Axum and Actix waits for the stable version.

## The speed, with one thread

**This result is intermediate and does not meet the milestone**, which only counts with several threads and with Axum and Actix.

On 2026-12-25, at commit 093b08b, on a virtual machine with 4 cores of a 2.1 GHz Intel Xeon (kernel 6.18), with
Express 5.3.0, Node 26.15.1 and oha 1.17.0. The server in Types uses one thread, and Express, one process. The measurements
were shorter than those of the document of the milestone: 3 rounds of 8 seconds, with 3 of warm-up, and not 10 of 30 with 10.
In each load, the median of the rounds. The p99 is that of the rate at which both servers bear the load: 70% of the throughput of the slower one.

| Load, connections | Types, per second | Express, per second | Minimal in C, per second | p99 of Types | p99 of Express | Memory of Types | Memory of Express |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Text, 64 | 90,845 | 36,076 | 146,525 | 0.73 ms | 54.03 ms | 4.4 MiB | 101.4 MiB |
| Text, 1,024 | 113,137 | 23,859 | 140,852 | 0.80 ms | 34.43 ms | 5.0 MiB | 130.2 MiB |
| JSON, 64 | 86,404 | 30,317 | 150,428 | 0.78 ms | 191.41 ms | 4.5 MiB | 101.7 MiB |
| JSON, 1,024 | 77,386 | 24,065 | 154,614 | 0.91 ms | 213.37 ms | 5.2 MiB | 132.7 MiB |
| Validation, 64 | 55,800 | 17,423 | 131,705 | 0.83 ms | 53.91 ms | 4.5 MiB | 110.9 MiB |
| Validation, 1,024 | 59,699 | 18,170 | 141,381 | 0.93 ms | 32.01 ms | 5.2 MiB | 137.5 MiB |
| File of 64 KiB, 64 | 35,457 | 8,030 | 54,181 | 0.72 ms | 114.81 ms | 4.6 MiB | 202.0 MiB |
| File of 64 KiB, 1,024 | 26,371 | 7,333 | 52,709 | 0.83 ms | 86.97 ms | 5.9 MiB | 253.9 MiB |
| One connection per request, 64 | 53,827 | 19,730 | 57,490 | 1.61 ms | 150.54 ms | 4.6 MiB | 176.7 MiB |
| One connection per request, 1,024 | 45,642 | 21,341 | 50,624 | 2.03 ms | 67.58 ms | 5.0 MiB | 175.7 MiB |

By the geometric mean of the loads, Types has 3.2 times the throughput of Express (interval from 3.1 to 3.4) and 0.60 of the throughput of the
minimal server (0.58 to 0.63), with 3% of the memory of Express. **The target of the milestone against Express is 5 times the throughput, and this
version does not get there.** The load generator was above 90% of its CPU with the minimal server in almost all the loads and
with both in the load of one connection per request: in those cases, the real throughput may be higher.

## One hour of load

On 2026-12-25, with the binary of 0.3.0 (f2d55df), on a virtual machine with 4 cores: 15.8 million responses to the
normal clients and no error, with wrong requests, slow clients and responses that nobody reads at the same time. The p99
was 0.7 ms. The memory of the process stayed stable at 550 MiB, with a `memoryLimit` of 256 MiB: the collector only collects when the
memory doubles. This proof does not look at the cuts between reads, which are left to `differ.ts`.

## The comparison with other readers

What matters is where each request ends and what reaches the program. A request that both accept must be the
same. If only one accepts it, `differ.rs` looks for the reason among the rules of RFCs 9110 and 9112 and of section 10 of
[docs/types-3.md](../docs/types-3.md), without knowing the answer of `std/http`. Without a reason, it is a failure.

Each input goes twice through Types: whole, in `simulate`, and through the server, with the reads and the sends cut at
any point by a random draw, also with the place of the reads full (`compiler/test/http-cut.ts`). Both must give the
same. The first version of this proof only used `simulate`, and so it did not see three defects of the server in the cuts between
reads, already fixed: with them, this one fails in the first millions of inputs.

On 2026-12-25, with seed 7: 100 million inputs, 15.7 million requests accepted by Types and no failure.
Almost all the differences are refusals by Types under one of those rules. These are the ones that go the other way:

| What Types does and the other does not | Why |
| --- | --- |
| Accepts a method that it does not know, such as `T`. llhttp refuses (error 6) | RFC 9110 leaves the list open, and the program decides. Hyper also accepts |
| Accepts `PRI / HTTP/1.1`. llhttp refuses (error 9) | `PRI` is only the beginning of HTTP/2 with `*` and `HTTP/2.0`, which gets 505 |
| Accepts `http://a%20` as a complete address. Hyper refuses | RFC 3986 allows `%` in the name of the server. `Host`, if it comes, must be equal |
| Accepts a chunk such as `1;`, without the name of an extension. llhttp refuses (error 2) | The grammar asks for a name. The extension is ignored, and the end of the chunk does not change. Hyper also accepts |
| Accepts a space before the `;` of the extension. llhttp refuses (error 12) | RFC 9112 allows it, in section 7.1.1 |
| Accepts `Content-Length` and `Transfer-Encoding` after the last chunk. llhttp refuses (errors 11 and 15) | The fields there are discarded: they do not reach the program and do not decide any size |
| Reads another request after `Connection: close d`. llhttp closes (error 5) | `close d` is not the option `close`. Hyper also goes on |
| Closes after `Connection: ÿx, Close`, and goes on after `Connection:, x, keep-alive` in HTTP/1.0. Hyper does not | The option is in the list. Another part of it is not a valid option, and Hyper ignores the whole field |
