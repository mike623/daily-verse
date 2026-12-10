const PUBLIC_ORIGIN = "https://verse.namike.me";

// Static assets are served before this runs; we only see requests that miss.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Day pages moved under /verse/; keep old /YYYY/MM/DD/ links working.
    const oldDay = url.pathname.match(/^\/(\d{4})\/(\d{2})\/(\d{2})(\/.*)?$/);
    if (oldDay) {
      const rest = oldDay[4] && oldDay[4] !== "/" ? oldDay[4] : "/";
      return Response.redirect(
        `${PUBLIC_ORIGIN}/verse/${oldDay[1]}/${oldDay[2]}/${oldDay[3]}${rest}${url.search}`,
        301
      );
    }
    // Podcast episodes live in R2 (not git). Podcast apps need Range/206.
    const audio = url.pathname.match(/^\/audio\/([\w.-]+\.mp3)$/);
    if (audio && (request.method === "GET" || request.method === "HEAD")) {
      return serveAudio(env.AUDIO, audio[1], request);
    }
    return new Response("Not Found", { status: 404, headers: { "cache-control": "no-store" } });
  }
};

async function serveAudio(bucket, key, request) {
  const head = await bucket.head(key);
  if (!head) return new Response("Not Found", { status: 404 });
  const range = parseRange(request.headers.get("range"), head.size);
  if (range === "invalid") {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${head.size}` } });
  }
  const headers = new Headers({
    "accept-ranges": "bytes",
    "content-type": "audio/mpeg",
    "cache-control": "public, max-age=31536000, immutable",
    etag: head.httpEtag
  });
  if (request.method === "HEAD") {
    headers.set("content-length", String(head.size));
    return new Response(null, { headers });
  }
  const obj = await bucket.get(key, range ? { range } : {});
  if (!obj) return new Response("Not Found", { status: 404 });
  if (!range) {
    headers.set("content-length", String(head.size));
    return new Response(obj.body, { headers });
  }
  const end = range.offset + range.length - 1;
  headers.set("content-range", `bytes ${range.offset}-${end}/${head.size}`);
  headers.set("content-length", String(range.length));
  return new Response(obj.body, { status: 206, headers });
}

// Single "bytes=a-b" / "bytes=a-" / "bytes=-n" range → {offset, length}; null = whole file.
export function parseRange(value, size) {
  const m = value && value.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let start, end;
  if (m[1] === "") {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) return "invalid";
  return { offset: start, length: end - start + 1 };
}
