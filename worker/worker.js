// Copa a Copa · servidor en directo (Cloudflare Worker, plan gratuito)
// Guarda tu clave de la API en el secreto BS_API_KEY y deja que la web pida
// perfiles, partidas y clubes de cualquier jugador al momento.
const ALLOWED = ["https://youniversesvideo.github.io"]; // dominios que pueden usarlo
const UPSTREAM = "https://bsproxy.royaleapi.dev/v1";    // proxy con IP fija (45.79.218.79)
const TTL = 60_000;                                     // 1 min de caché para no gastar peticiones
const cache = new Map();

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) || origin.startsWith("http://localhost") ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin"
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const json = (body, status = 200) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });

    // Solo se permiten estas rutas: players/TAG, players/TAG/battlelog, clubs/TAG
    const m = new URL(req.url).pathname.match(/^\/(players|clubs)\/([0289PYLQGRJCUV]{3,14})(\/battlelog)?\/?$/i);
    if (!m || (m[1] === "clubs" && m[3])) return json({ error: "ruta no válida" }, 404);
    if (!env.BS_API_KEY) return json({ error: "falta el secreto BS_API_KEY" }, 500);
    const path = `/${m[1].toLowerCase()}/%23${m[2].toUpperCase()}${m[3] ? "/battlelog" : ""}`;

    const hit = cache.get(path);
    if (hit && Date.now() - hit.at < TTL) return json(hit.body, hit.status);
    const r = await fetch(UPSTREAM + path, { headers: { Authorization: "Bearer " + env.BS_API_KEY, Accept: "application/json" } });
    const body = await r.text();
    if (r.ok || r.status === 404) { cache.set(path, { at: Date.now(), body, status: r.status }); if (cache.size > 500) cache.delete(cache.keys().next().value); }
    return json(body, r.status);
  }
};
