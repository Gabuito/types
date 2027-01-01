//! Clients for the security tests of the HTTP milestone: the common ones, which measure the latency, and those that
//! try to hold the server. Usage: clients ROLE ADDRESS SECONDS [numbers of the role].
//! Each role writes one JSON line with what it saw.
use socket2::{Domain, Protocol, Socket, Type};
use std::net::SocketAddr;
use std::time::{Duration, Instant};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpSocket, TcpStream};
use tokio::task::JoinSet;
use tokio::time::{sleep, sleep_until, timeout};

const GET: &[u8] = b"GET / HTTP/1.1\r\nHost: a\r\n\r\n";

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let to: SocketAddr = args[1].parse().expect("endereço");
    let seconds: f64 = args[2].parse().expect("segundos");
    let number = |i: usize, default: usize| args.get(i).and_then(|one| one.parse().ok()).unwrap_or(default);
    let end = Instant::now() + Duration::from_secs_f64(seconds);
    match args[0].as_str() {
        "normal" => normal(to, end, number(3, 50), number(4, 20) as u64, number(5, 0) == 1).await,
        "drip" => many(to, number(3, 1000), end, Kind::Drip).await,
        "deaf" => many(to, number(3, 1000), end, Kind::Deaf(number(4, 1 << 20))).await,
        "sip" => many(to, number(3, 1000), end, Kind::Sip(number(4, 1 << 20))).await,
        "churn" => churn(to, end, number(3, 300), number(4, 1 << 20)).await,
        "download" => download(to, number(3, 10 << 20), number(4, 1 << 20)).await,
        other => panic!("papel desconhecido: {other}"),
    }
}

/// Connections that ask, wait for the response, rest and ask again. One that drops is an error. With
/// apart, each one comes from another address of 127.0.0.0/8.
async fn normal(to: SocketAddr, end: Instant, count: usize, rest: u64, apart: bool) {
    let mut tasks = JoinSet::new();
    for i in 0..count {
        tasks.spawn(async move {
            let mut times: Vec<u32> = Vec::new();
            let mut errors: Vec<String> = Vec::new();
            let mut stream: Option<TcpStream> = None;
            let mut answer = vec![0u8; 4096];
            sleep(Duration::from_millis(i as u64 % rest.max(1))).await;
            while Instant::now() < end {
                let start = Instant::now();
                let done = timeout(Duration::from_secs(20), async {
                    if stream.is_none() {
                        let socket = TcpSocket::new_v4()?;
                        if apart {
                            socket.bind(SocketAddr::from(([127, 0, 1, (i % 250 + 1) as u8], 0)))?;
                        }
                        stream = Some(socket.connect(to).await?);
                        stream.as_ref().unwrap().set_nodelay(true)?;
                    }
                    let s = stream.as_mut().unwrap();
                    s.write_all(GET).await?;
                    let mut size = 0;
                    while !answer[..size].ends_with(b"\r\n\r\nHello, World!") {
                        let more = s.read(&mut answer[size..]).await?;
                        if more == 0 {
                            return Err(std::io::Error::other(format!("fechou depois de {size} bytes")));
                        }
                        size += more;
                    }
                    if !answer.starts_with(b"HTTP/1.1 200 OK\r\n") {
                        return Err(std::io::Error::other("outra resposta"));
                    }
                    Ok::<(), std::io::Error>(())
                })
                .await;
                match done {
                    Ok(Ok(())) => times.push(start.elapsed().as_micros() as u32),
                    Ok(Err(error)) => {
                        errors.push(error.to_string());
                        stream = None;
                    }
                    Err(_) => {
                        errors.push("20 s sem resposta".into());
                        stream = None;
                    }
                }
                sleep(Duration::from_millis(rest)).await;
            }
            (times, errors)
        });
    }
    let (mut times, mut errors) = (Vec::new(), Vec::new());
    while let Some(done) = tasks.join_next().await {
        let (some, wrong) = done.unwrap();
        times.extend(some);
        errors.extend(wrong);
    }
    times.sort_unstable();
    let at = |part: f64| times.get(((times.len() as f64 * part) as usize).min(times.len().saturating_sub(1))).map_or(0.0, |one| *one as f64 / 1000.0);
    println!(
        "{{\"answers\":{},\"errors\":{},\"first\":{:?},\"p50\":{},\"p99\":{},\"max\":{}}}",
        times.len(), errors.len(), errors.first().cloned().unwrap_or_default(), at(0.5), at(0.99), at(1.0)
    );
}

#[derive(Clone, Copy)]
enum Kind {
    /// One byte of the headers every 5 seconds.
    Drip,
    /// Asks for a response of this size and never reads.
    Deaf(usize),
    /// Asks and reads one byte per second.
    Sip(usize),
}

/// With little receive memory, so that the response stays in the server, and not in the system.
fn narrow(to: SocketAddr) -> std::io::Result<TcpSocket> {
    let socket = Socket::new(Domain::for_address(to), Type::STREAM, Some(Protocol::TCP))?;
    socket.set_recv_buffer_size(4096)?;
    socket.set_nonblocking(true)?;
    Ok(TcpSocket::from_std_stream(socket.into()))
}

/// Keeps that many connections to the end, or until the server closes them, and counts how long each one lasted.
async fn many(to: SocketAddr, count: usize, end: Instant, kind: Kind) {
    let mut tasks = JoinSet::new();
    for i in 0..count {
        tasks.spawn(async move {
            sleep(Duration::from_millis((i / 4) as u64)).await;
            let mut stream = narrow(to)?.connect(to).await?;
            let start = Instant::now();
            let mut text = String::from("GET / HTTP/1.1\r\nHost: a\r\nX: ");
            text.push_str(&"y".repeat(4000));
            if let Kind::Deaf(size) | Kind::Sip(size) = kind {
                stream.write_all(format!("GET /size/{size} HTTP/1.1\r\nHost: a\r\n\r\n").as_bytes()).await?;
            }
            let mut byte = [0u8; 1];
            let mut sent = 0;
            while Instant::now() < end {
                let alive = match kind {
                    Kind::Drip => {
                        let wrote = stream.write_all(&text.as_bytes()[sent..=sent]).await.is_ok();
                        sent += 1;
                        // The 408 response or the end of the connection ends the wait.
                        wrote && timeout(Duration::from_secs(5), stream.read(&mut byte)).await.is_err()
                    }
                    Kind::Sip(_) => {
                        let read = timeout(Duration::from_secs(5), stream.read(&mut byte)).await;
                        sleep(Duration::from_secs(1)).await;
                        !matches!(read, Ok(Ok(0)) | Ok(Err(_)))
                    }
                    Kind::Deaf(_) => {
                        // Without reading, the end only shows up when writing: a loose byte between the requests.
                        sleep(Duration::from_secs(1)).await;
                        stream.write_all(b"G").await.is_ok()
                    }
                };
                if !alive {
                    return Ok(Some(start.elapsed().as_secs_f64()));
                }
            }
            Ok::<Option<f64>, std::io::Error>(None)
        });
    }
    let (mut ended, mut open, mut refused) = (Vec::new(), 0, 0);
    while let Some(done) = tasks.join_next().await {
        match done.unwrap() {
            Ok(Some(took)) => ended.push(took),
            Ok(None) => open += 1,
            Err(_) => refused += 1,
        }
    }
    ended.sort_unstable_by(f64::total_cmp);
    println!(
        "{{\"ended\":{},\"open\":{open},\"refused\":{refused},\"shortest\":{:.1},\"longest\":{:.1}}}",
        ended.len(), ended.first().copied().unwrap_or(0.0), ended.last().copied().unwrap_or(0.0)
    );
}

/// That many new connections per second, each asks for a large response and does not read it. The oldest ones
/// are closed when they go past a thousand, to renew them.
async fn churn(to: SocketAddr, end: Instant, rate: usize, size: usize) {
    let mut open = std::collections::VecDeque::new();
    let (mut made, mut failed) = (0usize, 0usize);
    let start = Instant::now();
    let request = format!("GET /size/{size} HTTP/1.1\r\nHost: a\r\n\r\n");
    while Instant::now() < end {
        let done = async {
            let mut stream = narrow(to)?.connect(to).await?;
            stream.write_all(request.as_bytes()).await?;
            Ok::<TcpStream, std::io::Error>(stream)
        };
        match timeout(Duration::from_secs(5), done).await {
            Ok(Ok(stream)) => open.push_back(stream),
            _ => failed += 1,
        }
        made += 1;
        if open.len() > 1000 {
            open.pop_front();
        }
        sleep_until((start + Duration::from_secs_f64(made as f64 / rate as f64)).into()).await;
    }
    println!("{{\"made\":{made},\"failed\":{failed}}}");
}

/// Downloads a response at this rate, in bytes per second, from another address of 127.0.0.0/8.
async fn download(to: SocketAddr, size: usize, rate: usize) {
    let socket = narrow(to).unwrap();
    if to.ip().is_loopback() && to.is_ipv4() {
        socket.bind("127.0.0.2:0".parse().unwrap()).unwrap();
    }
    let mut stream = socket.connect(to).await.unwrap();
    stream.write_all(format!("GET /size/{size} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n").as_bytes()).await.unwrap();
    let start = Instant::now();
    let mut total = 0usize;
    let mut head = Vec::new();
    let mut piece = vec![0u8; 16384];
    let mut why = String::new();
    loop {
        match stream.read(&mut piece).await {
            Ok(0) => break,
            Ok(count) => {
                if head.len() < 1024 {
                    head.extend_from_slice(&piece[..count.min(1024)]);
                }
                total += count;
            }
            Err(error) => {
                why = error.to_string();
                break;
            }
        }
        sleep_until((start + Duration::from_secs_f64(total as f64 / rate as f64)).into()).await;
    }
    let first = head.windows(4).position(|w| w == b"\r\n\r\n").map_or(0, |at| at + 4);
    println!("{{\"body\":{},\"wanted\":{size},\"seconds\":{:.1},\"error\":{why:?}}}", total.saturating_sub(first), start.elapsed().as_secs_f64());
}
