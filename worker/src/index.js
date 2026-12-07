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
    return new Response("Not Found", { status: 404, headers: { "cache-control": "no-store" } });
  }
};
