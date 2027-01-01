/* Reads a text with llhttp and gives the digest of each whole request, equal to that of reader.ty. */
#include "llhttp.h"
#include <string.h>

typedef unsigned long long u64;
#define START 0x811c9dc5ull
#define MOST 64

typedef struct {
  llhttp_t parser;
  u64 *digests; /* of each request */
  unsigned count;
  u64 url, body, sum, field;
  int trailers;
  const char *url_at;
  size_t url_size;
} Reader;

static u64 mix(u64 sum, const char *at, size_t size) {
  for (size_t i = 0; i < size; i++) sum = ((sum ^ (unsigned char)at[i]) * 0x01000193ull) & 0xffffffffull;
  return sum;
}
static int on_begin(llhttp_t *p) {
  Reader *r = (Reader *)p;
  r->url = r->sum = 0;
  r->body = mix(START, "\r", 1);
  r->trailers = 0;
  r->url_size = 0;
  r->field = START;
  return 0;
}
static int on_method(llhttp_t *p, const char *at, size_t size) {
  Reader *r = (Reader *)p;
  r->url = mix(START, at, size);
  return 0;
}
static int on_method_end(llhttp_t *p) {
  Reader *r = (Reader *)p;
  r->url = mix(r->url, "\n", 1);
  return 0;
}
static int on_url(llhttp_t *p, const char *at, size_t size) {
  Reader *r = (Reader *)p; /* comes in consecutive parts, because the input is a single one */
  if (r->url_size == 0) r->url_at = at;
  r->url_size += size;
  return 0;
}
/* Only the path and the query: without http://server, and without a ? that has nothing after it. */
static int on_url_end(llhttp_t *p) {
  Reader *r = (Reader *)p;
  const char *at = r->url_at, *end = at + r->url_size;
  if (*at != '/' && *at != '*') {
    while (at + 3 <= end && memcmp(at, "://", 3) != 0) at++;
    at += 3;
    while (at < end && *at != '/' && *at != '?') at++;
    if (at >= end || *at == '?') r->url = mix(r->url, "/", 1);
  }
  if (at < end && end[-1] == '?' && memchr(at, '?', end - at) == end - 1) end--;
  if (at < end) r->url = mix(r->url, at, end - at);
  return 0;
}
static int on_field(llhttp_t *p, const char *at, size_t size) {
  Reader *r = (Reader *)p;
  for (size_t i = 0; i < size; i++) {
    char c = at[i];
    if (c >= 'A' && c <= 'Z') c += 32;
    r->field = mix(r->field, &c, 1);
  }
  return 0;
}
static int on_field_end(llhttp_t *p) {
  Reader *r = (Reader *)p;
  r->field = mix(r->field, ":", 1);
  return 0;
}
static int on_value(llhttp_t *p, const char *at, size_t size) {
  Reader *r = (Reader *)p;
  /* llhttp gives the spaces at the end, which are not part of the value. */
  while (size > 0 && (at[size - 1] == ' ' || at[size - 1] == '\t')) size--;
  r->field = mix(r->field, at, size);
  return 0;
}
static int on_value_end(llhttp_t *p) {
  Reader *r = (Reader *)p;
  if (!r->trailers) r->sum += r->field * 5;
  r->field = START;
  return 0;
}
static int on_headers(llhttp_t *p) {
  ((Reader *)p)->trailers = 1;
  return 0;
}
static int on_body(llhttp_t *p, const char *at, size_t size) {
  Reader *r = (Reader *)p;
  r->body = mix(r->body, at, size);
  return 0;
}
static int on_end(llhttp_t *p) {
  Reader *r = (Reader *)p;
  if (r->count < MOST) r->digests[r->count++] = r->url + r->sum + r->body * 3;
  return 0;
}

/* Returns how many requests ended, and in *error the llhttp code, or 0. */
unsigned read_llhttp(const char *input, size_t size, u64 *digests, int *error) {
  static llhttp_settings_t settings;
  if (settings.on_message_begin == 0) {
    llhttp_settings_init(&settings);
    settings.on_message_begin = on_begin;
    settings.on_method = on_method;
    settings.on_method_complete = on_method_end;
    settings.on_url = on_url;
    settings.on_url_complete = on_url_end;
    settings.on_header_field = on_field;
    settings.on_header_field_complete = on_field_end;
    settings.on_header_value = on_value;
    settings.on_header_value_complete = on_value_end;
    settings.on_headers_complete = on_headers;
    settings.on_body = on_body;
    settings.on_message_complete = on_end;
  }
  Reader r;
  memset(&r, 0, sizeof r);
  llhttp_init(&r.parser, HTTP_REQUEST, &settings);
  r.digests = digests;
  const char *at = input;
  llhttp_errno_t what;
  while ((what = llhttp_execute(&r.parser, at, size - (at - input))) == HPE_PAUSED_UPGRADE) {
    at = llhttp_get_error_pos(&r.parser);
    llhttp_resume_after_upgrade(&r.parser);
  }
  *error = what;
  return r.count;
}
