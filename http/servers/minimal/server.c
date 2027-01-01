// The minimal server of docs/marco-http.md: only the system calls. It accepts, reads to the end of the request
// and sends ready bytes, without interpreting anything. It shows the largest possible gain in each load.
// Usage: minimal PORT FILE_WITH_THE_RESPONSE [THREADS] [fecha]
// The response is the header and the body, both ready. With "arquivo:PATH" in place of the body, what the
// file has is read from the disk at each request, as the others do.
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <fcntl.h>
#include <netinet/tcp.h>
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <unistd.h>

enum { MOST = 1 << 20, READ = 1 << 16 };

struct client {
    int fd;
    size_t got;     // bytes of the current request that have already arrived
    size_t need;    // size of the whole request, or 0 while the header has not ended
    size_t sent;    // bytes of the response that have already gone
    size_t length;  // size of the response being sent, or 0
    char *answer;   // only when the response did not fit at once
    char head[2048];
};

static char *head, *path;
static size_t head_length;
static int closes, port;

static int door(void) {
    int fd = socket(AF_INET, SOCK_STREAM | SOCK_NONBLOCK | SOCK_CLOEXEC, 0), on = 1;
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &on, sizeof on);
    setsockopt(fd, SOL_SOCKET, SO_REUSEPORT, &on, sizeof on);
    struct sockaddr_in at = {.sin_family = AF_INET, .sin_port = htons(port), .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
    socklen_t size = sizeof at;
    if (bind(fd, (struct sockaddr *)&at, size) || listen(fd, 1024) || getsockname(fd, (struct sockaddr *)&at, &size)) {
        perror("listen");
        exit(1);
    }
    port = ntohs(at.sin_port);
    return fd;
}

static void drop(struct client *c) {
    close(c->fd);
    free(c->answer);
    free(c);
}

// 1 if everything went, 0 if some is missing, -1 if the connection ended.
static int push(struct client *c, const char *answer) {
    while (c->sent < c->length) {
        ssize_t n = send(c->fd, answer + c->sent, c->length - c->sent, MSG_NOSIGNAL);
        if (n < 0) return errno == EAGAIN ? 0 : -1;
        c->sent += n;
    }
    c->length = c->sent = 0;
    return 1;
}

static int reply(struct client *c, char *scratch) {
    c->length = head_length;
    memcpy(scratch, head, head_length);
    if (path) {
        int fd = open(path, O_RDONLY | O_CLOEXEC);
        struct stat facts;
        if (fd < 0 || fstat(fd, &facts)) return -1;
        ssize_t n;
        while ((n = read(fd, scratch + c->length, MOST)) > 0) c->length += n;
        close(fd);
    }
    size_t whole = c->length;
    int went = push(c, scratch);
    if (went == 0) {
        c->answer = malloc(whole);
        memcpy(c->answer, scratch, whole);
    }
    return went;
}

static size_t body_of(const char *text) {
    const char *at = strcasestr(text, "\r\ncontent-length:");
    return at ? strtoul(at + 17, NULL, 10) : 0;
}

// 0 if the connection ended.
static int feed(struct client *c, char *bytes, char *scratch) {
    for (;;) {
        ssize_t n = recv(c->fd, bytes, READ, 0);
        if (n == 0 || (n < 0 && errno != EAGAIN)) return 0;
        if (n < 0) return 1;
        for (ssize_t i = 0; i < n;) {
            if (c->need == 0) {
                if (c->got + 1 >= sizeof c->head) return 0;
                c->head[c->got++] = bytes[i++];
                if (c->got < 4 || memcmp(c->head + c->got - 4, "\r\n\r\n", 4)) continue;
                c->head[c->got] = 0;
                c->need = c->got + body_of(c->head);
            } else {
                size_t some = c->need - c->got < (size_t)(n - i) ? c->need - c->got : (size_t)(n - i);
                c->got += some;
                i += some;
            }
            if (c->got < c->need) continue;
            c->got = c->need = 0;
            int went = reply(c, scratch);
            if (went < 0 || (went > 0 && closes)) return 0;
            if (went == 0) return i == n; // the load generator does not send another request before the response
        }
        if (n < READ) return 1;
    }
}

static void *work(void *given) {
    int listener = (int)(long)given, poll = epoll_create1(EPOLL_CLOEXEC), on = 1;
    struct epoll_event all[256], one = {.events = EPOLLIN, .data.ptr = NULL};
    char *bytes = malloc(READ), *scratch = malloc(2 * MOST + head_length);
    epoll_ctl(poll, EPOLL_CTL_ADD, listener, &one);
    for (;;) {
        int count = epoll_wait(poll, all, 256, -1);
        for (int i = 0; i < count; i++) {
            struct client *c = all[i].data.ptr;
            if (!c) {
                int fd;
                while ((fd = accept4(listener, NULL, NULL, SOCK_NONBLOCK | SOCK_CLOEXEC)) >= 0) {
                    setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, sizeof on);
                    c = calloc(1, sizeof *c);
                    c->fd = fd;
                    struct epoll_event its = {.events = EPOLLIN | EPOLLOUT | EPOLLET, .data.ptr = c};
                    epoll_ctl(poll, EPOLL_CTL_ADD, fd, &its);
                }
                continue;
            }
            if (c->length) {
                int went = push(c, c->answer);
                if (went == 0) continue;
                free(c->answer);
                c->answer = NULL;
                if (went < 0 || closes) {
                    drop(c);
                    continue;
                }
            }
            if (!feed(c, bytes, scratch)) drop(c);
        }
    }
    return NULL;
}

int main(int count, char **given) {
    if (count < 3) return 2;
    port = atoi(given[1]);
    int threads = count > 3 ? atoi(given[3]) : 1;
    closes = count > 4;
    FILE *file = fopen(given[2], "rb");
    head = calloc(1, MOST);
    head_length = file ? fread(head, 1, MOST - 1, file) : 0;
    char *mark = strstr(head, "\r\n\r\narquivo:");
    if (mark) {
        path = strdup(mark + 12);
        path[strcspn(path, "\n")] = 0;
        head_length = mark + 4 - head;
    }
    signal(SIGPIPE, SIG_IGN);
    for (int i = 0; i < threads; i++) {
        pthread_t id;
        pthread_create(&id, NULL, work, (void *)(long)door());
    }
    fprintf(stderr, "%d\n", port);
    pause();
}
