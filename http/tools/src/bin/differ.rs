//! Compares the request reader of std/http with Hyper and llhttp, on inputs damaged at
//! random. Usage: differ CASES READER SEED COUNT. CASES holds texts with the size in 4 bytes: the
//! first 4 bytes say how many are loose parts, and the others are requests. READER is reader.ty
//! compiled.
//!
//! What matters is where each request ends and what reaches the application. A request that both
//! accept has to be the same. If only one accepts, `why` looks for the reason, a rule of RFCs 9110 and
//! 9112 or of section 10 of docs/types-3.md, without knowing what std/http answered. Without a reason, it is a failure.
use http_body_util::{BodyExt, Empty};
use hyper::body::{Bytes, Incoming};
use hyper::rt::{Read, ReadBufCursor, Write};
use hyper::server::conn::http1;
use hyper::service::service_fn;
use hyper::{Request, Response};
use std::cell::RefCell;
use std::collections::BTreeMap;
use std::io::{BufRead, BufReader, Write as _};
use std::pin::{Pin, pin};
use std::process::{Command, Stdio};
use std::rc::Rc;
use std::task::{Context, Poll, Waker};

unsafe extern "C" {
    fn read_llhttp(input: *const u8, size: usize, digests: *mut u64, error: *mut i32) -> u32;
}

const START: u64 = 0x811c9dc5;
fn mix(from: u64, text: &[u8]) -> u64 {
    text.iter().fold(from, |sum, c| ((sum ^ *c as u64) * 0x01000193) & 0xffff_ffff)
}

// ---------------------------------------------------------------- Hyper

struct Wire<'a> {
    input: &'a [u8],
}
impl Read for Wire<'_> {
    fn poll_read(mut self: Pin<&mut Self>, _: &mut Context<'_>, mut to: ReadBufCursor<'_>) -> Poll<std::io::Result<()>> {
        let size = self.input.len().min(to.remaining());
        to.put_slice(&self.input[..size]);
        self.input = &self.input[size..];
        Poll::Ready(Ok(()))
    }
}
impl Write for Wire<'_> {
    fn poll_write(self: Pin<&mut Self>, _: &mut Context<'_>, from: &[u8]) -> Poll<std::io::Result<usize>> {
        Poll::Ready(Ok(from.len()))
    }
    fn poll_flush(self: Pin<&mut Self>, _: &mut Context<'_>) -> Poll<std::io::Result<()>> {
        Poll::Ready(Ok(()))
    }
    fn poll_shutdown(self: Pin<&mut Self>, _: &mut Context<'_>) -> Poll<std::io::Result<()>> {
        Poll::Ready(Ok(()))
    }
}

/// The same digest of reader.ty.
async fn digest(request: Request<Incoming>) -> Option<u64> {
    let (head, body) = request.into_parts();
    let mut sum = mix(mix(mix(START, head.method.as_str().as_bytes()), b"\n"), head.uri.path().as_bytes());
    if let Some(query) = head.uri.query().filter(|one| !one.is_empty()) {
        sum = mix(mix(sum, b"?"), query.as_bytes());
    }
    for (name, value) in &head.headers {
        sum = sum.wrapping_add(mix(mix(mix(START, name.as_str().as_bytes()), b":"), value.as_bytes()).wrapping_mul(5));
    }
    let body = body.collect().await.ok()?.to_bytes();
    Some(sum.wrapping_add(mix(mix(START, b"\r"), &body).wrapping_mul(3)))
}

fn read_hyper(input: &[u8], seen: &Rc<RefCell<Vec<u64>>>) -> bool {
    seen.borrow_mut().clear();
    let service = service_fn(|request| {
        let seen = seen.clone();
        async move {
            if let Some(one) = digest(request).await {
                seen.borrow_mut().push(one);
            }
            Ok::<_, std::convert::Infallible>(Response::new(Empty::<Bytes>::new()))
        }
    });
    let mut connection = pin!(http1::Builder::new().half_close(true).header_read_timeout(None).serve_connection(Wire { input }, service));
    let mut context = Context::from_waker(Waker::noop());
    for _ in 0..10_000 {
        if let Poll::Ready(result) = connection.as_mut().poll(&mut context) {
            return result.is_err_and(|error| !error.is_incomplete_message());
        }
    }
    panic!("o Hyper não terminou: {:?}", String::from_utf8_lossy(input));
}

// ---------------------------------------------------------------- why refuse

fn is_token(c: u8) -> bool {
    c.is_ascii_alphanumeric() || b"!#$%&'*+-.^_`|~".contains(&c)
}
fn trim(text: &[u8]) -> &[u8] {
    let first = text.iter().position(|c| *c != b' ' && *c != b'\t').unwrap_or(text.len());
    let last = text.iter().rposition(|c| *c != b' ' && *c != b'\t').map_or(first, |at| at + 1);
    &text[first..last]
}
struct Head<'a> {
    fields: Vec<(Vec<u8>, &'a [u8])>,
    end: usize,
}
impl Head<'_> {
    fn all(&self, name: &str) -> Vec<&[u8]> {
        self.fields.iter().filter(|one| one.0 == name.as_bytes()).map(|one| one.1).collect()
    }
}

/// The fields, from position at up to the empty line, or what is wrong with them.
fn fields(input: &[u8], mut at: usize) -> Result<Option<Head<'_>>, &'static str> {
    let mut all = Vec::new();
    loop {
        let Some(size) = input[at..].iter().position(|c| *c == b'\n') else {
            // Without the end of the line, there can still be a loose CR or a control byte in what came.
            return Ok(None);
        };
        let line = &input[at..at + size];
        at += size + 1;
        let Some(line) = line.strip_suffix(b"\r") else { return Err("LF sem CR") };
        if line.is_empty() {
            return Ok(Some(Head { fields: all, end: at }));
        }
        if line[0] == b' ' || line[0] == b'\t' {
            return Err("linha dobrada ou que começa com espaço");
        }
        let Some(colon) = line.iter().position(|c| *c == b':') else { return Err("campo sem dois-pontos") };
        if colon == 0 || !line[..colon].iter().all(|c| is_token(*c)) {
            return Err("nome de campo inválido");
        }
        let value = trim(&line[colon + 1..]);
        if value.contains(&b'\r') {
            return Err("CR solto");
        }
        if value.iter().any(|c| (*c < 32 && *c != b'\t') || *c == 127) {
            return Err("controle no valor de um campo");
        }
        all.push((line[..colon].to_ascii_lowercase(), value));
        if all.len() > 100 {
            return Err("mais de 100 campos");
        }
    }
}

fn authority(host: &[u8]) -> Option<(Vec<u8>, &[u8])> {
    let cut = if host.first() == Some(&b'[') { host.iter().position(|c| *c == b']')? + 1 } else { host.iter().position(|c| *c == b':').unwrap_or(host.len()) };
    let (name, port) = host.split_at(cut);
    let port = match port {
        b"" => port,
        _ => port.strip_prefix(b":").filter(|one| one.iter().all(u8::is_ascii_digit))?,
    };
    let good = if name.first() == Some(&b'[') {
        name.len() > 3 && name[1..name.len() - 1].iter().all(|c| c.is_ascii_hexdigit() || *c == b':' || *c == b'.')
    } else {
        name.iter().all(|c| c.is_ascii_alphanumeric() || b"!$%&'()*+,;=._~-".contains(c)) && !(name.is_empty() && host.contains(&b':'))
    };
    good.then(|| (name.to_ascii_lowercase(), if port == b"80" { b"" } else { port }))
}

/// What the message that starts at at has that a rule forbids; None if nothing. Ok(end) would be too much, since
/// the caller only wants the reason: `end` receives where it ends, if it ends.
fn why(input: &[u8], at: usize, end: &mut Option<usize>) -> Option<&'static str> {
    let input = &input[..];
    let Some(size) = input[at..].iter().position(|c| *c == b'\n') else {
        return why_line(&input[at..], false).err();
    };
    let line = &input[at..at + size];
    if line.is_empty() || line == b"\r" {
        return Some("linha vazia antes da requisição");
    }
    let (method, target, old) = match why_line(line, true) {
        Ok(parts) => parts,
        Err(reason) => return Some(reason),
    };
    let head = match fields(input, at + size + 1) {
        Ok(Some(head)) => head,
        Ok(None) => return None,
        Err(reason) => return Some(reason),
    };
    let hosts = head.all("host");
    if hosts.len() > 1 {
        return Some("Host repetido");
    }
    if hosts.is_empty() && !old {
        return Some("HTTP/1.1 sem Host");
    }
    let host = hosts.first().map(|one| authority(one));
    if host == Some(None) {
        return Some("Host inválido");
    }
    if target[0] != b'/' && target != b"*" {
        let rest = &target[7..];
        let own = &rest[..rest.iter().position(|c| *c == b'/' || *c == b'?').unwrap_or(rest.len())];
        if own.contains(&b'@') {
            return Some("endereço completo com usuário");
        }
        if own.is_empty() || authority(own).is_none() {
            return Some("endereço completo inválido");
        }
        if host.is_some() && host.flatten() != authority(own) {
            return Some("Host diferente do endereço completo");
        }
    }
    let _ = method;
    let (lengths, codings) = (head.all("content-length"), head.all("transfer-encoding"));
    if lengths.len() > 1 {
        return Some("Content-Length repetido");
    }
    if !lengths.is_empty() && !codings.is_empty() {
        return Some("Content-Length com Transfer-Encoding");
    }
    if codings.len() > 1 {
        return Some("Transfer-Encoding repetido");
    }
    if let Some(coding) = codings.first() {
        if !coding.eq_ignore_ascii_case(b"chunked") {
            return Some("Transfer-Encoding que não é chunked");
        }
        if old {
            return Some("Transfer-Encoding em HTTP/1.0");
        }
        return why_chunks(input, head.end, end);
    }
    let mut size = 0u64;
    if let Some(length) = lengths.first() {
        if length.is_empty() || !length.iter().all(u8::is_ascii_digit) {
            return Some("Content-Length que não é um número");
        }
        match std::str::from_utf8(length).unwrap().parse::<u64>() {
            Ok(value) => size = value,
            Err(_) => return Some("Content-Length que não cabe em u64"),
        }
    }
    if size > 1 << 20 {
        return Some("corpo acima de bodyLimit");
    }
    let last = head.end + size as usize;
    *end = (last <= input.len()).then_some(last);
    None
}

fn why_line(line: &[u8], whole: bool) -> Result<(&[u8], &[u8], bool), &'static str> {
    let size = line.iter().position(|c| !is_token(*c)).unwrap_or(line.len());
    if size == line.len() && !whole {
        return if size > 32 { Err("método com mais de 32 letras") } else { Ok((line, b"/", true)) };
    }
    if size == line.len() {
        return Err("linha sem alvo ou sem versão");
    }
    if size == 0 || line[size] != b' ' {
        return Err("método com caractere inválido");
    }
    let method = &line[..size];
    if size > 32 {
        return Err("método com mais de 32 letras");
    }
    if method.eq_ignore_ascii_case(b"CONNECT") {
        return Err("CONNECT, que pede um túnel");
    }
    let rest = &line[size + 1..];
    let size = rest.iter().position(|c| *c == b' ').unwrap_or(rest.len());
    let target = &rest[..size];
    let mut query = false;
    for (i, c) in target.iter().enumerate() {
        let hex = |at: usize| target.get(at).is_some_and(u8::is_ascii_hexdigit);
        match c {
            b'\r' if i + 1 == target.len() => return Err("linha sem versão"),
            b'?' => query = true,
            b'%' if !(hex(i + 1) && hex(i + 2)) => return if !whole && i + 3 > target.len() { Ok((method, b"/", true)) } else { Err("% sem dois dígitos hexadecimais") },
            b'%' if &target[i + 1..i + 3] == b"00" => return Err("%00 no alvo"),
            _ if c.is_ascii_alphanumeric() || b"!$%&'()*+,;=:@/._~|[]-".contains(c) => {}
            _ if query && b"{}^`\\".contains(c) => {}
            _ => return Err("caractere inválido no alvo"),
        }
    }
    if !whole {
        return Ok((method, b"/", true));
    }
    if target.is_empty() || size == rest.len() {
        return Err("linha sem alvo ou sem versão");
    }
    if target[0] != b'/' && !(target == b"*" && method == b"OPTIONS") && !(target.len() >= 7 && target[..7].eq_ignore_ascii_case(b"http://")) {
        return Err("alvo que não é caminho nem http://");
    }
    let Some(version) = rest[size + 1..].strip_suffix(b"\r") else { return Err("LF sem CR") };
    match version {
        b"HTTP/1.1" => Ok((method, target, false)),
        b"HTTP/1.0" => Ok((method, target, true)),
        [b'H', b'T', b'T', b'P', b'/', a, b'.', b] if a.is_ascii_digit() && b.is_ascii_digit() => Err("versão que não é 1.0 nem 1.1"),
        _ => Err("versão mal escrita"),
    }
}

/// The start of the line with the size of a chunk, which has not ended yet.
fn why_size(line: &[u8]) -> Option<&'static str> {
    let digits = line.iter().position(|c| !c.is_ascii_hexdigit()).unwrap_or(line.len());
    let rest = &line[digits..];
    if digits == 0 && !line.is_empty() {
        return Some("bloco: tamanho inválido");
    }
    if digits > 16 {
        return Some("bloco: mais de 16 dígitos");
    }
    let after = trim(rest);
    if !after.is_empty() && after[0] != b';' && rest != b"\r" {
        return Some("bloco: texto depois do tamanho");
    }
    let inside = rest.strip_suffix(b"\r").unwrap_or(rest);
    inside.iter().any(|c| (*c < 32 && *c != b'\t') || *c == 127).then_some("bloco: controle na extensão")
}

fn why_chunks(input: &[u8], mut at: usize, end: &mut Option<usize>) -> Option<&'static str> {
    let mut total = 0u64;
    loop {
        let Some(size) = input[at..].iter().position(|c| *c == b'\n') else {
            return why_size(&input[at..]);
        };
        let line = &input[at..at + size];
        at += size + 1;
        let Some(line) = line.strip_suffix(b"\r") else { return Some("bloco: LF sem CR") };
        let digits = line.iter().position(|c| !c.is_ascii_hexdigit()).unwrap_or(line.len());
        if digits == 0 {
            return Some("bloco: tamanho inválido");
        }
        let after = trim(&line[digits..]);
        if (after.is_empty() && digits != line.len()) || (!after.is_empty() && after[0] != b';') {
            return Some("bloco: texto depois do tamanho");
        }
        if line.iter().any(|c| (*c < 32 && *c != b'\t') || *c == 127) {
            return Some("bloco: controle na extensão");
        }
        if digits > 16 {
            return Some("bloco: mais de 16 dígitos");
        }
        let value = u64::from_str_radix(std::str::from_utf8(&line[..digits]).unwrap(), 16).unwrap();
        total = total.saturating_add(value);
        if total > 1 << 20 {
            return Some("corpo acima de bodyLimit");
        }
        if value == 0 {
            return match fields(input, at) {
                Ok(head) => {
                    *end = head.map(|one| one.end);
                    None
                }
                Err(_) => Some("campo inválido depois do último bloco"),
            };
        }
        at += value as usize;
        match input.get(at..at + 2) {
            Some(b"\r\n") => at += 2,
            Some(_) => return Some("bloco: falta CRLF no fim"),
            None => return (input.len() > at && input[at] != b'\r').then_some("bloco: falta CRLF no fim"),
        }
    }
}

// ---------------------------------------------------------------- sorteio

struct Draw(u64);
impl Draw {
    fn next(&mut self, limit: usize) -> usize {
        self.0 = self.0.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        ((z ^ (z >> 31)) % limit as u64) as usize
    }
}
fn mutated(draw: &mut Draw, pieces: &[Vec<u8>], cases: &[Vec<u8>], text: &mut Vec<u8>) {
    text.clear();
    text.extend_from_slice(&cases[draw.next(cases.len())]);
    if draw.next(3) == 0 {
        text.extend_from_slice(&cases[draw.next(cases.len())]);
    }
    for _ in 0..draw.next(4) {
        let at = draw.next(text.len() + 1);
        match draw.next(8) {
            0 => drop(text.drain(at..(at + 1 + draw.next(4)).min(text.len()).max(at))),
            1..=3 => drop(text.splice(at..at, pieces[draw.next(pieces.len())].iter().copied())),
            4 if at < text.len() => text[at] = draw.next(256) as u8,
            5 => {
                let from = draw.next(text.len() + 1);
                let rest = text[from..].to_vec();
                text.truncate(at);
                text.extend(rest);
            }
            6 => text.truncate(at),
            _ => {
                let part = text[at..(at + draw.next(30)).min(text.len())].repeat(1 + draw.next(6));
                text.splice(at..at, part);
            }
        }
    }
}

fn framed(bytes: &[u8]) -> Vec<Vec<u8>> {
    let mut all = Vec::new();
    let mut at = 0;
    while at < bytes.len() {
        let size = u32::from_le_bytes(bytes[at..at + 4].try_into().unwrap()) as usize;
        all.push(bytes[at + 4..at + 4 + size].to_vec());
        at += 4 + size;
    }
    all
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let bytes = std::fs::read(&args[0]).unwrap();
    let split = u32::from_le_bytes(bytes[..4].try_into().unwrap()) as usize;
    let mut cases = framed(&bytes[4..]);
    let pieces: Vec<Vec<u8>> = cases.drain(..split).collect();
    let (seed, count): (u64, usize) = (args[2].parse().unwrap(), args[3].parse().unwrap());

    let mut child = Command::new(&args[1]).arg(&args[2]).stdin(Stdio::piped()).stdout(Stdio::piped()).spawn().unwrap();
    let mut to = child.stdin.take().unwrap();
    let mut from = BufReader::with_capacity(1 << 20, child.stdout.take().unwrap());
    let (pieces, cases) = (std::sync::Arc::new(pieces), std::sync::Arc::new(cases));
    let copies = (pieces.clone(), cases.clone());
    // The same inputs are drawn here and in what hands them to the Types reader.
    let writer = std::thread::spawn(move || {
        let (mut draw, mut text, mut all) = (Draw(seed), Vec::new(), Vec::new());
        for i in 0..count {
            mutated(&mut draw, &copies.0, &copies.1, &mut text);
            all.extend_from_slice(&(text.len() as u32).to_le_bytes());
            all.extend_from_slice(&text);
            if all.len() > 1 << 18 || i + 1 == count {
                to.write_all(&all).unwrap();
                all.clear();
            }
        }
    });

    let mut classes: BTreeMap<String, (u64, String)> = BTreeMap::new();
    let (mut failures, mut agreed, mut requests) = (0u64, 0u64, 0u64);
    let (mut draw, mut text, mut line) = (Draw(seed), Vec::new(), String::new());
    let hyper_seen = Rc::new(RefCell::new(Vec::new()));
    let (mut ours, mut llhttp): (Vec<u64>, [u64; 64]) = (Vec::new(), [0; 64]);
    for i in 0..count {
        mutated(&mut draw, &pieces, &cases, &mut text);
        line.clear();
        if from.read_line(&mut line).unwrap() == 0 {
            println!("FALHOU o leitor da Types acabou na entrada {i}: {:?}", String::from_utf8_lossy(&text));
            std::process::exit(1);
        }
        ours.clear();
        let mut end = "";
        for part in line.trim_end().split(' ') {
            match part.strip_prefix('r') {
                Some(digest) => ours.push(digest.parse().unwrap()),
                None => end = part,
            }
        }
        requests += ours.len() as u64;
        let wrong = read_hyper(&text, &hyper_seen);
        let hyper = hyper_seen.borrow();
        let mut error = 0;
        let size = unsafe { read_llhttp(text.as_ptr(), text.len(), llhttp.as_mut_ptr(), &mut error) } as usize;
        for (who, theirs, refused) in [("Hyper", &hyper[..], wrong), ("llhttp", &llhttp[..size], error != 0)] {
            let same = ours.iter().zip(theirs).take_while(|(a, b)| a == b).count();
            // Where the first one in which the two differ starts, by the size of those that Types accepted before.
            let mut at = 0;
            let mut reason = None;
            for step in 0..=same {
                let mut finish = None;
                reason = why(&text, at, &mut finish);
                if step < same {
                    match (reason, finish) {
                        (None, Some(next)) => at = next,
                        _ => {
                            // Both accepted what `why` would refuse, or does not know where it ends.
                            reason = None;
                            at = usize::MAX;
                            break;
                        }
                    }
                }
            }
            let class = if at == usize::MAX {
                Err("os dois aceitam o que a regra proíbe")
            } else if same < ours.len() && same < theirs.len() {
                Err("a mesma requisição, lida de dois modos")
            } else if same < theirs.len() {
                match (end, reason) {
                    ("c", _) => Ok("a Types já tinha fechado, como a requisição anterior pedia".to_string()),
                    ("-", _) => Err("a Types espera o fim de uma que o outro aceitou"),
                    (_, Some(reason)) => Ok(format!("só ele aceita: {reason}")),
                    _ => Err("a Types recusa sem motivo conhecido"),
                }
            } else if same < ours.len() {
                match reason {
                    Some(_) => Err("a Types aceita o que a regra proíbe"),
                    None => Ok(theirs_refuse(&text, at, who, error)),
                }
            } else {
                match (end.len() == 3, refused, reason) {
                    (true, _, None) => Err("a Types recusa sem motivo conhecido"),
                    (true, true, _) | (false, false, _) => {
                        agreed += 1;
                        continue;
                    }
                    (true, false, Some(reason)) => Ok(format!("só a Types recusa logo: {reason}")),
                    (false, true, _) if end == "c" => {
                        agreed += 1;
                        continue;
                    }
                    (false, true, _) => Ok("a Types ainda espera o fim da linha para recusar".to_string()),
                }
            };
            let (name, bad) = match class {
                Ok(name) => (name, false),
                Err(name) => (format!("FALHOU {name}"), true),
            };
            failures += bad as u64;
            let entry = classes.entry(format!("{who}: {name}")).or_insert((0, String::new()));
            entry.0 += 1;
            let shown = text.iter().map(|c| *c as char).collect::<String>();
            if entry.1.is_empty() || shown.len() < entry.1.len() {
                entry.1 = shown;
            }
        }
    }
    writer.join().unwrap();
    drop(from);
    let right = child.wait().unwrap().success();
    println!("{{\"inputs\":{count},\"requests\":{requests},\"agreed\":{agreed},\"failures\":{},\"classes\":[", failures + !right as u64);
    let all: Vec<String> = classes.iter().map(|(name, (count, example))| format!("[{name:?},{count},{}]", json(example))).collect();
    println!("{}]}}", all.join(",\n"));
}

/// Why the other would refuse what Types accepts. It goes in the name of the class, to be read and explained.
fn theirs_refuse(_: &[u8], _: usize, who: &str, error: i32) -> String {
    if who == "llhttp" { format!("só a Types aceita: erro {error}") } else { "só a Types aceita".to_string() }
}

fn json(text: &str) -> String {
    let mut out = String::from("\"");
    for c in text.chars() {
        if c == '"' || c == '\\' {
            out.push('\\');
            out.push(c);
        } else if (c as u32) < 32 || (c as u32) > 126 {
            out.push_str(&format!("\\u{:04x}", c as u32));
        } else {
            out.push(c);
        }
    }
    out + "\""
}
