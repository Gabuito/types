# Security

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private form instead: [report a vulnerability](https://github.com/Gabuito/types/security/advisories/new). Only you and the maintainers can read it.

It helps to include:

- the Types release or commit, and the operating system;
- the smallest program or request that shows the problem;
- what happens, and what should happen instead.

## What counts

- A program the compiler accepts, without `raw`, that reads or writes memory it should not, or that uses memory after it is freed.
- A program that reaches files, the network or other processes without the effect declared in `uses`.
- An input that makes the standard library misbehave: HTTP, JSON, files, processes.
- A compiler, runner or release file that does something other than what this repository says.

`uses` is checked when a program is compiled. It is not a sandbox: a running program has every permission the system gives it.

A compiler crash, a wrong error message or a wrong result with no effect on security can go in a public issue.

## Supported versions

Types is before version 1.0. Only the latest release gets fixes. The fix is published as a new version, and its notes describe the problem and credit you, if you want.
