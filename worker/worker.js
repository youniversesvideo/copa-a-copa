// Copa a Copa · servidor en directo (Cloudflare Worker, plan gratuito)
// Guarda tu clave de la API en el secreto BS_API_KEY y deja que la web pida
// perfiles, partidas y clubes de cualquier jugador al momento.
//
// Opcional (recomendado): "Guardar mi historial". Crea un espacio KV y vincúlalo
// a este worker con el nombre FOLLOW (Workers > tu worker > Settings > Bindings > KV).
// Así la web puede apuntar a los jugadores que lo pidan y la actualización
// automática les guarda las partidas cada 20 minutos (se borran a los 30 días sin entrar).
const ALLOWED = ["https://youniversesvideo.github.io"]; // dominios que pueden usarlo
const UPSTREAM = "https://bsproxy.royaleapi.dev/v1";    // proxy con IP fija (45.79.218.79)
const TTL = 60_000;                                     // 1 min de caché para no gastar peticiones
const FOLLOW_DAYS = 30;                                 // se deja de seguir tras 30 días sin entrar
const FOLLOW_MAX = 2000;                                // tope de jugadores seguidos
const TAG = "[0289PYLQGRJCUV]{3,14}";
const cache = new Map();

async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const okOrigin = ALLOWED.includes(origin) || origin.startsWith("http://localhost");
    const cors = {
      "Access-Control-Allow-Origin": okOrigin ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Vary": "Origin"
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const json = (body, status = 200, cacheable = true) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": cacheable ? "public, max-age=60" : "no-store" } });
    const path0 = new URL(req.url).pathname;

    // ── Qué sabe hacer este worker (la web lo consulta para mostrar o no "Guardar mi historial")
    if (path0 === "/features") return json({ follow: !!env.FOLLOW, days: FOLLOW_DAYS }, 200, false);

    // ── Lista de seguidos: solo para la actualización automática (firma = sha256 de la clave de la API)
    if (path0 === "/follow" && req.method === "GET") {
      if (!env.FOLLOW || !env.BS_API_KEY) return json({ error: "sin KV" }, 501, false);
      if (req.headers.get("X-Key") !== await sha256(env.BS_API_KEY)) return json({ error: "no autorizado" }, 403, false);
      const tags = []; let cursor;
      do { const r = await env.FOLLOW.list({ prefix: "t:", cursor }); tags.push(...r.keys.map(k => k.name.slice(2))); cursor = r.list_complete ? null : r.cursor; } while (cursor && tags.length < FOLLOW_MAX);
      return json({ tags }, 200, false);
    }

    // ── Apuntarse / darse de baja (solo desde la web)
    const f = path0.match(new RegExp(`^/follow/(${TAG})/?$`, "i"));
    if (f) {
      if (!env.FOLLOW) return json({ error: "sin KV" }, 501, false);
      if (!okOrigin) return json({ error: "origen no permitido" }, 403, false);
      const key = "t:" + f[1].toUpperCase();
      if (req.method === "DELETE") { await env.FOLLOW.delete(key); return json({ ok: true, following: false }, 200, false); }
      if (req.method === "POST") {
        // Solo se escribe una vez al día por jugador (el plan gratuito da 1.000 escrituras diarias)
        const today = new Date().toISOString().slice(0, 10), prev = await env.FOLLOW.get(key);
        if (prev !== today) await env.FOLLOW.put(key, today, { expirationTtl: FOLLOW_DAYS * 86400 });
        return json({ ok: true, following: true, days: FOLLOW_DAYS }, 200, false);
      }
      if (req.method === "GET") return json({ following: !!(await env.FOLLOW.get(key)) }, 200, false);
    }

    // ── Datos de la API: players/TAG, players/TAG/battlelog, clubs/TAG
    const m = path0.match(new RegExp(`^/(players|clubs)/(${TAG})(/battlelog)?/?$`, "i"));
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
