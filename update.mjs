// Descarga tus datos de la API oficial de Brawl Stars y los guarda en site/data/.
// Lo ejecuta GitHub Actions cada 20 minutos. No necesita instalar nada (Node 20+).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "site", "data");
const BASE = process.env.BS_API_BASE || "https://bsproxy.royaleapi.dev/v1";
const KEY = process.env.BS_API_KEY;

const readJSON = async (p, fallback) => { try { return JSON.parse(await readFile(p, "utf8")); } catch { return fallback; } };
const writeJSON = async (p, v) => { await mkdir(dirname(p), { recursive: true }); await writeFile(p, JSON.stringify(v)); };
const normTag = t => String(t).trim().toUpperCase().replace(/^#/, "").replace(/O/g, "0");

async function api(path) {
  if (process.env.BS_MOCK) return (await import("./mock.mjs")).mock(path);
  const res = await fetch(BASE + path, { headers: { Authorization: "Bearer " + KEY, Accept: "application/json" } });
  if (!res.ok) {
    let reason = "";
    try { const j = await res.json(); reason = j.reason || j.message || ""; } catch {}
    throw new Error(`HTTP ${res.status} ${reason} en ${path}`);
  }
  return res.json();
}

// "20261210T201500.000Z" -> Date
const parseBT = s => new Date(s.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, "$1-$2-$3T$4:$5:$6"));
const dayIn = (date, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

function slimBattle(b, tag) {
  const me = "#" + tag;
  const all = [...(b.battle?.players || []), ...((b.battle?.teams || []).flat())];
  const p = all.find(x => x.tag === me);
  const brawler = p?.brawler || p?.brawlers?.[0];
  return {
    t: b.battleTime,
    ev: { id: b.event?.id ?? null, mode: b.event?.mode || b.battle?.mode || null, map: b.event?.map || null },
    mode: b.battle?.mode || b.event?.mode || null,
    type: b.battle?.type || null,
    result: b.battle?.result || null,
    rank: b.battle?.rank ?? null,
    tc: b.battle?.trophyChange ?? null,
    br: brawler ? { id: brawler.id, name: brawler.name, tr: brawler.trophies ?? null } : null
  };
}

async function updatePlayer(rawTag, cfg) {
  const tag = normTag(rawTag);
  const dir = join(DATA, tag);
  const enc = encodeURIComponent("#" + tag);
  const [player, log] = await Promise.all([api(`/players/${enc}`), api(`/players/${enc}/battlelog`)]);

  const slimPlayer = {
    tag: player.tag, name: player.name, nameColor: player.nameColor || null,
    trophies: player.trophies, highestTrophies: player.highestTrophies, expLevel: player.expLevel,
    wins3v3: player["3vs3Victories"] ?? null, soloWins: player.soloVictories ?? null, duoWins: player.duoVictories ?? null,
    club: player.club?.name ? { tag: player.club.tag, name: player.club.name } : null,
    brawlers: (player.brawlers || []).map(b => ({ id: b.id, name: b.name, power: b.power, rank: b.rank, trophies: b.trophies, highestTrophies: b.highestTrophies }))
  };
  await writeJSON(join(dir, "player.json"), slimPlayer);

  // Partidas: el juego solo da las ~25 últimas, así que las vamos acumulando.
  const old = await readJSON(join(dir, "battles.json"), []);
  const byTime = new Map(old.map(b => [b.t, b]));
  for (const b of log.items || []) if (b.battleTime) byTime.set(b.battleTime, slimBattle(b, tag));
  const cutoff = Date.now() - cfg.battleDays * 864e5;
  const battles = [...byTime.values()].filter(b => parseBT(b.t).getTime() >= cutoff).sort((a, b) => b.t.localeCompare(a.t));
  await writeJSON(join(dir, "battles.json"), battles);

  // Historial diario: una foto por día (se sobrescribe la de hoy en cada pasada).
  const hist = await readJSON(join(dir, "history.json"), { days: {} });
  const today = dayIn(new Date(), cfg.timezone);
  hist.days[today] = { total: slimPlayer.trophies, b: Object.fromEntries(slimPlayer.brawlers.map(b => [b.id, b.trophies])) };
  const keep = Object.keys(hist.days).sort().slice(-cfg.historyDays);
  hist.days = Object.fromEntries(keep.map(k => [k, hist.days[k]]));
  await writeJSON(join(dir, "history.json"), hist);

  return { tag, name: slimPlayer.name, trophies: slimPlayer.trophies };
}

async function main() {
  const cfg = { timezone: "Europe/Madrid", battleDays: 21, historyDays: 400, ...(await readJSON(join(ROOT, "config.json"), {})) };
  const meta = await readJSON(join(DATA, "meta.json"), { players: [] });
  if (!KEY && !process.env.BS_MOCK) {
    console.warn("⚠️  Falta el secreto BS_API_KEY: se publica la web sin actualizar datos.");
    meta.error = "Falta la clave de la API (secreto BS_API_KEY).";
    await writeJSON(join(DATA, "meta.json"), meta);
    return;
  }
  const tags = (cfg.tags || []).filter(t => normTag(t) && !/TUTAG/.test(normTag(t)));
  if (!tags.length) {
    meta.error = "Pon tu tag en config.json.";
    await writeJSON(join(DATA, "meta.json"), meta);
    console.warn("⚠️  No hay tags en config.json.");
    return;
  }
  const players = [], errors = [];
  for (const t of tags) {
    try { players.push(await updatePlayer(t, cfg)); console.log("✓", t); }
    catch (e) {
      console.error("✗", t, e.message);
      errors.push(`${t}: ${e.message}`);
      const prev = meta.players?.find(p => p.tag === "#" + normTag(t));
      if (prev) players.push(prev);
    }
  }
  try {
    const rot = await api("/events/rotation");
    const list = (Array.isArray(rot) ? rot : rot.items || []).map(r => ({ start: r.startTime, end: r.endTime, slot: r.slotId, ev: { id: r.event?.id, mode: r.event?.mode, map: r.event?.map } }));
    await writeJSON(join(DATA, "rotation.json"), list);
  } catch (e) { console.error("✗ rotación", e.message); errors.push("rotación: " + e.message); }

  await writeJSON(join(DATA, "meta.json"), {
    updatedAt: new Date().toISOString(),
    timezone: cfg.timezone,
    players: players.map(p => ({ tag: p.tag?.startsWith("#") ? p.tag : "#" + p.tag, name: p.name, trophies: p.trophies })),
    error: errors.length ? errors.join(" · ") : null
  });
  if (errors.length && !players.length) process.exitCode = 0; // publicamos igualmente para ver el aviso en la web
}

main().catch(e => { console.error(e); process.exitCode = 1; });
