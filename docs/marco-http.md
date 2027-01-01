# Milestone: HTTP server

An HTTP server written in Types must be much faster and safer than Express and than the most used servers in Rust. This document defines how that is measured. It was written on December 24, 2026, before there was a server or a result.

The milestone is separate from the [test with agents](teste-de-agentes.md) and only counts as met in the version with **several threads**, at the end of [Types-5](plano.md#types-5-concurrency-and-network).

## Competitors

| Server | Minimum versions | Configuration |
| --- | --- | --- |
| [Express](https://expressjs.com/en/advanced/best-practice-performance) | Express 5.3.0, Node 26.15.1 | `NODE_ENV=production` and one process per core, with `cluster`, as the project recommends |
| [Axum](https://crates.io/crates/axum) | Axum 0.8.9, Hyper 1.13.1, Tokio 1.55.0, Rust 1.100.1 | The `release` profile with LTO and a single `codegen-unit`, and one Tokio thread per core |
| [Actix Web](https://crates.io/crates/actix-web) | Actix Web 4.24.2, Rust 1.100.1 | The same profile, and one `worker` per core |

These are the stable versions of December 24, 2026. Axum and Actix Web are the two Rust frameworks with the most recent downloads among those looked up on crates.io.

- On the day of the measurement, the newest stable version of each one is used, never one older than those in the table.
- The servers in Rust are measured with the default allocator and with `mimalloc`. The better of the two counts in each load.
- The code of the competitors is in the repository before the measurement. Anyone can propose an improvement, and every proposal that makes a competitor faster without changing its behavior is accepted until the measurement.
- There is no proxy in front of any of them. Express recommends one, but that would measure the proxy.

## Rules equal for all

All the servers answer the same bytes in the body and send `Date`, `Content-Type` and `Content-Length`. All use the same limits, also in the measurement of speed: 16 KiB of headers, 1 MiB of body, 10 seconds to receive the headers and 30 seconds of idle connection. If a competitor does not offer a limit, that is recorded as a failure in the corresponding safety test, and it is measured without it.

The server in Types uses the default options of `types build`, with all the checks. The binary measured is the same one of the safety tests.

## Performance

**Environment:** the host of the session, with 4 cores: 2 pinned for the server and 2 for the load generator, through the interface `127.0.0.1`. Nothing else runs during the measurement. The report gives the model of the CPU, the kernel and the versions. **This host does not prove scale:** with 2 cores for the server, the result says little about many threads. Every report repeats this, and no announcement can claim the opposite without a measurement on a larger machine.

| Load | Request and response |
| --- | --- |
| Text | `GET /` with a response of 13 bytes |
| JSON | `GET /users/:id`, which reads the parameter and returns an object of about 200 bytes |
| Validation | `POST /orders` with 1 KiB of JSON, which validates all the fields, adds up the items and returns the total |
| File | `GET /files/a.bin`, with 64 KiB read from the disk |
| New connection | The text load, with one connection per request |

Each load is measured with 64 and with 1,024 connections, which gives ten combinations.

| Measure | How |
| --- | --- |
| Throughput | Requests per second with `oha` 1.17.0 at full speed, in 10 rounds of 30 seconds after 10 of warm-up |
| p50 and p99 latency | At a fixed rate of 70% of the lower throughput of the two compared, and with correction for requests that delay the next ones |
| Latency at its own throughput | p50 and p99 of each server at a fixed rate of 70% of its own throughput. Against Express, the previous measure leaves Types almost idle and would hide the pauses of the collector. It is published and does not decide |
| CPU of the generator | CPU use of the load generator in each round. Above 90% of its cores, the report warns that the limit measured may be its own |
| Memory | Largest sum of the proportional memory (PSS) of all the processes of the server, with 1,024 connections |

The order of the servers is drawn in each round. A round with any wrong or lost response counts as a failure of that server in the combination and is published. The comparison is the geometric mean of the ratios in the ten combinations. The 95% interval draws the rounds with replacement, 100 thousand times.

There are two levels, and both are published:

| Level | Against Express | Against Rust |
| --- | --- | --- |
| **Beats** | Throughput at least 5 times higher, p99 and memory at most half | Throughput higher than that of Axum and that of Actix Web, with both intervals entirely above 1.00, and p99 and memory not higher than those of either of them |
| **Milestone met** | The same | The same, and throughput at least **1.5 times** that of the better of the two |

The better of the two is the one with the higher geometric mean of throughput in the ten combinations. Only the owner of the project can lower the 1.5.

If the interval of the throughput against a Rust server contains 1.00, the report says **tie**. If it is below, it says **loss**. Beating Rust without reaching 1.5 times is published as such, and the milestone stays open.

### Minimal server

Before [Types-5](plano.md#types-5-concurrency-and-network), a server that only makes the system calls is measured in the ten combinations: it accepts, reads until the end of the request and sends ready bytes, without interpreting anything. It is written in C, with one thread per core, and published with the code.

In some loads, such as “New connection” and “File”, a large part of the time belongs to the operating system, and no language reduces it. The minimal server shows the largest possible gain in each load. The measurement serves to decide with numbers. It does not change any target: only the owner of the project can lower the 1.5.

## Safety

All the servers go through the same tests, and the results are published side by side. A flaw found in a competitor is reported in private to its project before the publication, with authorization from the owner of this project.

| Group | What is tested | Correct |
| --- | --- | --- |
| Malformed requests | At least 200 cases from RFC 9110 and RFC 9112: method, target, version, `Host` missing or repeated, space before `:`, folded lines, loose `CR` or `LF`, `NUL` | A 4xx response and a closed connection, or what the RFC allows. It never reaches the application |
| Request smuggling | `Content-Length` with `Transfer-Encoding`, repeated, with a sign or too large; variations of `chunked`; invalid chunk sizes. Directly and behind nginx and HAProxy | The number of requests seen by the application is the same that the legitimate client sent |
| Limits | Target, headers, body and chunks above the limit, also without declaring the size | 414, 431 or 413, with stable memory |
| Slow connections | A thousand connections that send 1 byte every 5 seconds, a thousand that do not read the response and a thousand that read 1 byte per second of a response of 1 MiB | Ended within the time limit, without running out of memory; normal clients stay with p99 below 100 ms |
| Full memory | One address that asks for 300 responses of 1 MiB per second, does not read them and renews the connections, while another downloads 10 MiB at 1 MiB per second and others make small requests | The download finishes whole, the normal clients stay with p99 below 100 ms, and the memory stays within the limit |
| Files | `..`, double encodings, `\`, `NUL`, absolute paths and links | Nothing outside the folder is read |
| Random inputs | 100 million requests generated by mutation, with the parser of Types compared to that of Hyper and to `llhttp` | Zero crashes, zero defects, zero growth of memory. Every difference is explained by the RFC |
| Duration | 24 hours under mixed load and invalid inputs | No crash, and stable memory after the first hour |

The public collections [Http11Probe](https://mda2av.github.io/Http11Probe) and [HTTP Garden](https://github.com/narfindustries/http-garden) serve as a starting point for the cases.

**Code without memory guarantee.** The server, the application and `std/http` have **zero** `raw` parts. Those that exist in the runtime, in `std/net` and in the thread library are listed one by one in the report, with the reason, by `types audit`.

The count is the same for all: everything that runs inside the process of the server, from the operating system up to the application.

| Server | What is included |
| --- | --- |
| Types | The runtime in Assembly, the `raw` parts and any C library loaded |
| Express | Node, with V8, libuv and the other libraries in C and C++, and the native dependencies |
| Axum and Actix Web | The lines in `unsafe` blocks and functions of the standard library, of Tokio, of the framework and of the dependencies, the allocator and the C library |

Lines of code are counted, without comments or empty lines, with the same program for all, published with the result. The total is divided by part, so that one can see where it comes from. Only the code that goes into the binary or is loaded counts, and when in doubt it counts for Types and not for the competitor.

Types beats a competitor in safety if it passes **all** the tests and has fewer lines without memory guarantee. If the competitor also passes all of them, the report says that the tests tied and that the difference is only in the memory guarantee.

## Result

The milestone is met if Types reaches the “milestone met” level in performance **and** beats the three competitors in safety, with several threads. The report gives each comparison, including those that Types loses. The limits above are not loosened after the first measurement.

### Intermediate results

At the end of [Types-3](plano.md#types-3-projects-and-tools) there is a server with one thread. It goes through the same safety tests and is measured against Express, with one process, and against the minimal server, with one thread. The result is published as intermediate and does not meet the milestone. The same goes for any measurement before the end of Types-5.

The measurement against Axum and Actix Web is left for the stable version, by a decision of the owner of the project on December 25, 2026, made before any measurement and not because of a result. The targets against the two do not change, and without it the milestone is not met.
