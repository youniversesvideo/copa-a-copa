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
const enc = tag => encodeURIComponent("#" + normTag(tag));
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(path) {
  if (process.env.BS_MOCK) return (await import("./mock.mjs")).mock(path);
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(BASE + path, { headers: { Authorization: "Bearer " + KEY, Accept: "application/json" } });
    if (res.ok) return res.json();
    if (res.status === 429 && attempt < 2) { await sleep(1500); continue; }
    let reason = "";
    try { const j = await res.json(); reason = j.reason || j.message || ""; } catch {}
    throw new Error(`HTTP ${res.status} ${reason} en ${path}`);
  }
}

// "20261210T201500.000Z" -> Date
const parseBT = s => new Date(s.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, "$1-$2-$3T$4:$5:$6"));
const dayIn = (date, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const names = arr => (arr || []).map(x => x?.name).filter(Boolean);

// Rivales y compañeros de una partida: [brawler, copas (o rango en clasificatoria), nivel de poder].
// Los bots de Brawl Stars aparecen con el nombre por defecto "Brawler" (su perfil real tiene nivel 1, 0 copas y ningún historial):
// se cuentan aparte y no entran en las medias ni en los counters.
// Verificación: cada "Brawler" nuevo se comprueba una vez (perfil inexistente, o nivel 1 con 0 copas = bot).
// Los que resultan ser jugadores reales se guardan aparte y ya no cuentan como bots.
// También hay bots con otros nombres (anuncios de Telegram, nombres normales…) en lobbies de menos de ~800 copas:
// en las partidas de los jugadores seguidos se comprueba el perfil de todos los jugadores de lobbies bajos.
let BOTC = {};
const NAMED = new Set(); // tags vistos con el nombre "Brawler"
const isBotP = p => !p?.tag || BOTC[p.tag] === 1 || (p.name === "Brawler" && BOTC[p.tag] !== 0);
function lobbyOf(b, me) {
  const bt = b.battle || {}, pb = p => p.brawler || p.brawlers?.[0];
  const row = p => { const x = pb(p); return x ? [x.name, x.trophies ?? null, x.power ?? null] : null; };
  let mine = null, opp = [], mates = [], bots = 0, botsMates = 0;
  const add = (p, own) => { if (isBotP(p)) { own ? botsMates++ : bots++; return; } (own ? mates : opp).push(p); };
  if (bt.teams) {
    const ti = bt.teams.findIndex(t => t.some(p => p.tag === me));
    bt.teams.forEach((t, i) => t.forEach(p => { if (p.tag === me) mine = p; else add(p, i === ti); }));
  } else if (bt.players) { for (const p of bt.players) { if (p.tag === me) mine = p; else add(p, false); } }
  const avg = (list, k) => { const v = list.map(pb).map(x => x?.[k]).filter(x => typeof x === "number"); return v.length ? Math.round(v.reduce((a, c) => a + c, 0) / v.length * 10) / 10 : null; };
  const out = { pw: pb(mine || {})?.power ?? null, lo: [avg(opp, "trophies"), avg(opp, "power"), opp.length], la: mates.length ? [avg(mates, "trophies"), avg(mates, "power")] : null };
  if (bots || botsMates) out.bot = [bots, botsMates];
  if (bt.teams && bt.teams.length === 2) { out.op = opp.map(row).filter(Boolean); out.mt = mates.map(row).filter(Boolean); }
  // Detalle de la partida: [tag, nombre, brawler, copas o rango, nivel, equipo/puesto, bot]
  const list = bt.teams ? bt.teams.flatMap((t, i) => t.map(p => [p, i])) : (bt.players || []).map((p, i) => [p, i]);
  if (list.length) out.pl = list.map(([p, i]) => { const x = pb(p); return [String(p.tag || "").replace("#", ""), String(p.name || "").slice(0, 24), x?.name || null, x?.trophies ?? null, x?.power ?? null, i, isBotP(p) ? 1 : 0]; });
  if (bt.starPlayer?.tag) out.sp = String(bt.starPlayer.tag).replace("#", "");
  if (bt.duration) out.du = bt.duration;
  return out;
}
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
    br: brawler ? { id: brawler.id, name: brawler.name, tr: brawler.trophies ?? null } : null,
    ts: b.battle?.teams ? b.battle.teams.map(t => t.length).join("v") : b.battle?.players ? "solo" + b.battle.players.length : null,
    ...lobbyOf(b, me)
  };
}
function isWin(b) {
  if (b.result === "victory") return true;
  if (b.result === "defeat" || b.result === "draw") return false;
  if (b.rank != null) return /solo/i.test(b.mode || b.ev?.mode || "") ? b.rank <= 4 : b.rank <= 2;
  return (b.tc || 0) > 0;
}
function mergeBattles(old, items, tag, days) {
  const byTime = new Map(old.map(b => [b.t, b]));
  for (const b of items || []) if (b.battleTime) byTime.set(b.battleTime, slimBattle(b, tag));
  const cutoff = Date.now() - days * 864e5;
  return [...byTime.values()].filter(b => parseBT(b.t).getTime() >= cutoff).sort((a, b) => b.t.localeCompare(a.t));
}
// Datos extra que da la API (liga, rachas, skin, buffies); se guardan si existen.
const extras = p => ({
  ranked: p.rankedRankName ? { name: p.rankedRankName, rank: p.rankedRank ?? null, elo: p.rankedElo ?? null, bestName: p.highestAllTimeRankedRankName || null, bestRank: p.highestAllTimeRankedRank ?? null, bestElo: p.highestAllTimeRankedElo ?? null, seasonBest: p.highestSeasonRankedRankName || null, seasonBestRank: p.highestSeasonRankedRank ?? null } : null,
  totalPrestige: p.totalPrestigeLevel ?? null,
  expPoints: p.expPoints ?? null, fame: p.fame ?? null, fameTier: p.fameTierName || null,
  records: { robo: p.bestRoboRumbleTime ?? null, bigBrawler: p.bestTimeAsBigBrawler ?? null },
  champ: p.isQualifiedFromChampionshipChallenge ?? null
});
const brawlerExtras = b => ({
  prestige: b.prestigeLevel ?? null, streak: b.currentWinStreak ?? null, maxStreak: b.maxWinStreak ?? null,
  skin: b.skin?.name || null, buffies: b.buffies ? { g: !!b.buffies.gadget, s: !!b.buffies.starPower, h: !!b.buffies.hyperCharge } : null
});
function slimPlayer(player) {
  return {
    tag: player.tag, name: player.name, nameColor: player.nameColor || null, icon: player.icon?.id ?? null,
    trophies: player.trophies, highestTrophies: player.highestTrophies, expLevel: player.expLevel,
    wins3v3: player["3vs3Victories"] ?? null, soloWins: player.soloVictories ?? null, duoWins: player.duoVictories ?? null,
    club: player.club?.name ? { tag: player.club.tag, name: player.club.name } : null,
    ...extras(player),
    brawlers: (player.brawlers || []).map(b => ({
      id: b.id, name: b.name, power: b.power, rank: b.rank, trophies: b.trophies, highestTrophies: b.highestTrophies,
      gadgets: names(b.gadgets), starPowers: names(b.starPowers), gears: names(b.gears),
      hyperCharges: b.hyperCharges ? names(b.hyperCharges) : null,
      gearIds: (b.gears || []).map(g => g.id), hcIds: (b.hyperCharges || []).map(h => h.id),
      ...brawlerExtras(b)
    }))
  };
}

async function updatePlayer(rawTag, cfg) {
  const tag = normTag(rawTag);
  const dir = join(DATA, tag);
  const [player, log] = await Promise.all([api(`/players/${enc(tag)}`), api(`/players/${enc(tag)}/battlelog`)]);
  // Si Supercell cambia el formato de la API, mejor fallar claro (salta el aviso por issue) que publicar datos rotos
  if (!Array.isArray(player?.brawlers) || typeof player?.trophies !== "number" || !Array.isArray(log?.items) || log.items.some(b => !b.battleTime || !b.battle))
    throw new Error("La API ha cambiado de formato (perfil o partidas sin los campos esperados)");
  SEEDS.push([tag, log.items, true]);
  const sp = slimPlayer(player);
  await writeJSON(join(dir, "player.json"), sp);

  // Partidas: el juego solo da las ~25 últimas, así que las vamos acumulando.
  const battles = mergeBattles(await readJSON(join(dir, "battles.json"), []), log.items, tag, cfg.battleDays);
  await writeJSON(join(dir, "battles.json"), battles);

  // Historial diario: una foto por día (se sobrescribe la de hoy en cada pasada).
  const hist = await readJSON(join(dir, "history.json"), { days: {} });
  const today = dayIn(new Date(), cfg.timezone);
  hist.days[today] = { total: sp.trophies, b: Object.fromEntries(sp.brawlers.map(b => [b.id, b.trophies])) };
  const keep = Object.keys(hist.days).sort().slice(-cfg.historyDays);
  hist.days = Object.fromEntries(keep.map(k => [k, hist.days[k]]));
  await writeJSON(join(dir, "history.json"), hist);

  return { tag: "#" + tag, name: sp.name, trophies: sp.trophies, club: sp.club?.tag || null };
}

// "Guardar mi historial": jugadores que lo han pedido desde la web (lista en el worker, KV FOLLOW).
// Cada pasada se guardan sus últimas partidas y una vez al día su perfil, como con los tags de config.json.
// Quien se da de baja o pasa 30 días sin entrar sale de la lista y sus datos se borran en la siguiente pasada.
async function updateFollowed(cfg) {
  if (!cfg.api || !KEY) return "sin worker";
  const { createHash } = await import("node:crypto");
  const { rm, readdir } = await import("node:fs/promises");
  const res = await fetch(cfg.api.replace(/\/$/, "") + "/follow", { headers: { "X-Key": createHash("sha256").update(KEY).digest("hex") } });
  if (res.status === 501 || res.status === 404) return res.status === 501 ? "sin KV" : "worker sin actualizar";
  if (!res.ok) throw new Error("lista de seguidos: HTTP " + res.status);
  const own = new Set((cfg.tags || []).map(normTag));
  const list = [...new Set(((await res.json()).tags || []).map(normTag))].filter(t => /^[0289PYLQGRJCUV]{3,14}$/.test(t) && !own.has(t)).slice(0, cfg.followMax || 500);
  const UD = join(DATA, "u"), keep = new Set(list);
  let removed = 0;
  for (const d of await readdir(UD).catch(() => [])) if (!keep.has(d)) { await rm(join(UD, d), { recursive: true, force: true }); removed++; }
  const today = dayIn(new Date(), cfg.timezone);
  let ok = 0, fail = 0, i = 0;
  const work = async () => {
    while (i < list.length) {
      const tag = list[i++], dir = join(UD, tag);
      try {
        const log = await api(`/players/${enc(tag)}/battlelog`);
        SEEDS.push([tag, log.items, true]);
        const old = await readJSON(join(dir, "battles.json"), []);
        await writeJSON(join(dir, "battles.json"), mergeBattles(old, log.items, tag, cfg.battleDays).slice(0, 1000));
        const hist = await readJSON(join(dir, "history.json"), { days: {}, since: today });
        if (!hist.days[today]) {
          const sp = slimPlayer(await api(`/players/${enc(tag)}`));
          hist.days[today] = { total: sp.trophies, b: Object.fromEntries(sp.brawlers.map(b => [b.id, b.trophies])) };
          const k = Object.keys(hist.days).sort().slice(-cfg.historyDays);
          hist.days = Object.fromEntries(k.map(d => [d, hist.days[d]]));
        }
        hist.since = hist.since || today;
        await writeJSON(join(dir, "history.json"), hist);
        ok++;
      } catch (e) { fail++; if (/HTTP 404/.test(e.message)) await rm(dir, { recursive: true, force: true }); }
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  return { followed: list.length, ok, fail, removed };
}

// Club: miembros y su historial diario de copas.
async function updateClub(clubTag, cfg) {
  const ct = normTag(clubTag);
  const c = await api(`/clubs/${enc(ct)}`);
  const club = {
    tag: c.tag, name: c.name, badge: c.badgeId ?? null, description: c.description || "", type: c.type || null, trophies: c.trophies, requiredTrophies: c.requiredTrophies ?? null,
    members: (c.members || []).map(m => ({ tag: m.tag, name: m.name, role: m.role, trophies: m.trophies, nameColor: m.nameColor || null, icon: m.icon?.id ?? null }))
  };
  await writeJSON(join(DATA, "clubs", ct + ".json"), club);
  const hp = join(DATA, "clubs", ct + "-history.json");
  const hist = await readJSON(hp, { days: {} });
  hist.days[dayIn(new Date(), cfg.timezone)] = { total: club.trophies, m: Object.fromEntries(club.members.map(m => [m.tag, m.trophies])) };
  const keep = Object.keys(hist.days).sort().slice(-120);
  hist.days = Object.fromEntries(keep.map(k => [k, hist.days[k]]));
  await writeJSON(hp, hist);
}

// Catálogo de brawlers (para saber cuántos gadgets, habilidades e hipercargas existen).
async function updateCatalogue() {
  const r = await api("/brawlers?limit=500");
  const list = (r.items || r || []).map(b => ({ id: b.id, name: b.name, gadgets: names(b.gadgets), starPowers: names(b.starPowers), gIds: (b.gadgets || []).map(x => x.id), spIds: (b.starPowers || []).map(x => x.id), hyperCharges: b.hyperCharges ? names(b.hyperCharges) : null }));
  await writeJSON(join(DATA, "brawlers.json"), list);
}

// Fichas de brawlers y modos (BrawlAPI, pública y sin clave): descripciones, clase, rareza, gadgets y habilidades.
async function updateInfo() {
  const get = async u => { const r = await fetch(u, { headers: { Accept: "application/json" } }); if (!r.ok) throw new Error(`HTTP ${r.status} en ${u}`); return r.json(); };
  const br = await get("https://api.brawlapi.com/v1/brawlers");
  const item = x => ({ id: x.id, name: x.name, desc: x.description || "" });
  await writeJSON(join(DATA, "brawlers-info.json"), (br.list || br).map(b => ({
    id: b.id, name: b.name, cls: b.class?.name || null, rarity: b.rarity ? { name: b.rarity.name, color: b.rarity.color } : null,
    desc: b.description || "", link: b.link || null, sp: (b.starPowers || []).map(item), g: (b.gadgets || []).map(item)
  })));
  const gm = await get("https://api.brawlapi.com/v1/gamemodes");
  await writeJSON(join(DATA, "gamemodes.json"), Object.fromEntries((gm.list || gm).map(m => [String(m.scHash || m.hash).toLowerCase(), { id: m.id, name: m.name, color: m.color || m.bgColor || null }])));
}

// Información de los mapas en rotación (BrawlAPI): entorno y enlace.
// Mapas de la rotación: datos de BrawlAPI (con el modo real para el icono) + historial de cuándo salen.
async function updateMaps() {
  const rot = await readJSON(join(DATA, "rotation.json"), []);
  const fp = join(DATA, "maps.json"), maps = await readJSON(fp, {});
  for (const r of rot) {
    const id = r.ev?.id; if (!id || (maps[id] && maps[id].gm)) continue;
    try { const res = await fetch("https://api.brawlapi.com/v1/maps/" + id); if (!res.ok) continue; const m = await res.json(); maps[id] = { id, name: m.name, env: m.environment?.name || null, mode: m.gameMode?.name || null, gm: m.gameMode?.id ?? null, color: m.gameMode?.color || null, link: m.link || null }; } catch {}
  }
  await writeJSON(fp, maps);
  const hp = join(DATA, "rotation-history.json"), h = await readJSON(hp, {});
  const today = new Date().toISOString().slice(0, 10);
  for (const r of rot) {
    const id = r.ev?.id; if (!id) continue;
    const e = h[id] || { name: r.ev.map, mode: r.ev.mode, first: today, last: today, days: 0 };
    if (e.last !== today) e.days++;
    if (!e.days) e.days = 1;
    e.last = today; e.mode = r.ev.mode; e.name = r.ev.map;
    h[id] = e;
  }
  await writeJSON(hp, h);
}

// Catálogo completo de mapas (para la "wiki" de mapas). Una vez al día.
async function updateMapsAll() {
  const fp = join(DATA, "maps-all.json"), old = await readJSON(fp, { at: null, list: [] });
  if (old.at && Date.now() - new Date(old.at) < 20 * 3600e3) return "skip";
  const res = await fetch("https://api.brawlapi.com/v1/maps"); if (!res.ok) throw new Error("BrawlAPI " + res.status);
  const d = await res.json();
  const list = (d.list || []).map(m => ({ id: m.id, name: m.name, mode: m.gameMode?.name || null, gm: m.gameMode?.id ?? null, color: m.gameMode?.color || null, env: m.environment?.name || null, off: !!m.disabled, last: m.lastActive ? new Date(m.lastActive * 1000).toISOString().slice(0, 10) : null, isNew: !!m.new }));
  await writeJSON(fp, { at: new Date().toISOString(), list });
  return list.length;
}

// Estadísticas y textos de habilidades desde la Brawl Stars Wiki (Fandom, CC BY-SA). Una vez al día.
const WIKI = "https://brawlstars.fandom.com/api.php";
const wclean = s => String(s || "").replace(/<br\s*\/?>/gi, " · ").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/'''?/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
function infobox(w) {
  const i = w.search(/\{\{\s*[^{}|]*Infobox/i); if (i < 0) return {};
  let depth = 0, j = i;
  for (; j < w.length; j++) { if (w.startsWith("{{", j)) { depth++; j++; } else if (w.startsWith("}}", j)) { depth--; j++; if (!depth) break; } }
  const body = w.slice(i + 2, j - 1);
  const out = {}; let d = 0, cur = "";
  const parts = [];
  for (let k = 0; k < body.length; k++) { const c = body[k]; if (body.startsWith("{{", k) || body.startsWith("[[", k)) d++; if (body.startsWith("}}", k) || body.startsWith("]]", k)) d--; if (c === "|" && d <= 0) { parts.push(cur); cur = ""; } else cur += c; }
  parts.push(cur);
  for (const p of parts.slice(1)) { const e = p.indexOf("="); if (e < 0) continue; const k = p.slice(0, e).trim(), v = wclean(p.slice(e + 1)); if (v) out[k] = v; }
  return out;
}
function sections(w) {
  const res = { attack: null, super: null, hyper: null, abil: {} };
  const a = w.match(/^==\s*Attack:\s*(.+?)\s*==\s*$/m); if (a) res.attack = wclean(a[1]);
  const s = w.match(/^==\s*Super:\s*(.+?)\s*==\s*$/m); if (s) res.super = wclean(s[1]);
  const h = w.match(/^==\s*Hypercharge:\s*(.+?)\s*==\s*$/m); if (h) res.hyper = wclean(h[1]);
  const quote = txt => { const m = txt.match(/\{\{Quote\|([^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*)\}\}/); return m ? wclean(m[1]) : null; };
  // Cada ===Nombre=== de gadgets / poderes estelares, y el {{Quote}} que acompaña a {{Buffie|...}}
  const re = /^===\s*(.+?)\s*===\s*$/gm; let m; const heads = [];
  while ((m = re.exec(w))) heads.push({ name: wclean(m[1]), i: m.index, end: re.lastIndex });
  for (let k = 0; k < heads.length; k++) {
    const seg = w.slice(heads[k].end, k + 1 < heads.length ? heads[k + 1].i : w.indexOf("\n==", heads[k].end) > 0 ? w.indexOf("\n==", heads[k].end) : undefined);
    const bi = seg.search(/\{\{Buffie\|/);
    const buff = bi > 0 ? (seg.slice(0, bi).match(/\{\{Quote\|([^{}]*)\}\}\s*$/) || [])[1] : null;
    res.abil[heads[k].name.toLowerCase()] = { buff: buff ? wclean(buff) : null };
  }
  const hs = h ? w.slice(h.index) : "";
  if (hs) { const nx = hs.indexOf("\n==", 5); const seg = hs.slice(0, nx > 0 ? nx : undefined); res.hyperDesc = quote(seg); const bi = seg.search(/\{\{Buffie\|/); res.hyperBuff = bi > 0 ? wclean((seg.slice(0, bi).match(/\{\{Quote\|([^{}]*)\}\}\s*$/) || [])[1] || "") || null : null; }
  return res;
}

// ── Wiki en español (nombres y textos oficiales, versión de España) ──
const WIKI_ES = "https://brawlstars.fandom.com/es/api.php";
const UA = { headers: { "User-Agent": "CopaACopa/1.0 (fan site; github.com/youniversesvideo/copa-a-copa)" } };
// Contenido del primer {{Expresión|...}} (la variante de España); quita plantillas internas como {{CI|Colt|}}.
function expr(seg) {
  const i = seg.search(/\{\{\s*Expresi[oó]n\s*\|/i); if (i < 0) return null;
  let d = 0, j = i;
  for (; j < seg.length; j++) { if (seg.startsWith("{{", j)) { d++; j++; } else if (seg.startsWith("}}", j)) { d--; j++; if (!d) break; } }
  let body = seg.slice(seg.indexOf("|", i) + 1, j - 1);
  body = body.replace(/\{\{\s*CI\s*\|([^|}]*)\|?[^}]*\}\}/gi, "$1").replace(/\{\{[^{}]*\}\}/g, "");
  // el último parámetro numérico es la recarga
  const parts = []; let dd = 0, cur = "";
  for (const c of body) { if (c === "[") dd++; if (c === "]") dd--; if (c === "|" && dd <= 0) { parts.push(cur); cur = ""; } else cur += c; }
  parts.push(cur);
  const txt = parts.filter(p => !/^\s*\d+(\.\d+)?\s*$/.test(p)).join(" ");
  return wclean(txt) || null;
}
function headClean(h) { return wclean(String(h).replace(/\{\{[^{}]*\}\}/g, "").replace(/<[^>]+>/g, "")).split("/")[0].trim(); }
// Divide el texto por secciones de nivel 2 y, dentro, por nivel 3.
function sectionTree(w) {
  const out = []; const re = /^(={2,3})\s*(.+?)\s*\1\s*$/gm; let m; const hs = [];
  while ((m = re.exec(w))) hs.push({ lvl: m[1].length, raw: m[2], i: m.index, end: re.lastIndex });
  for (let k = 0; k < hs.length; k++) { const h = hs[k]; h.body = w.slice(h.end, k + 1 < hs.length ? hs[k + 1].i : undefined); }
  let cur = null;
  for (const h of hs) { if (h.lvl === 2) { cur = { name: headClean(h.raw), raw: h.raw, body: h.body, subs: [] }; out.push(cur); } else if (cur) cur.subs.push({ name: headClean(h.raw), raw: h.raw, body: h.body }); }
  return out;
}
function kitEs(w) {
  const tree = sectionTree(w), r = { gadgets: [], stars: [] };
  const items = sec => { const list = []; for (const s of sec.subs) { if (/buffie/i.test(s.raw)) { if (list.length) list[list.length - 1].buff = expr(s.body); } else list.push({ name: s.name, desc: expr(s.body), buff: null }); } return list; };
  for (const s of tree) {
    const n = s.name.toLowerCase();
    if (/^ataque/.test(n)) r.attack = s.subs[0]?.name && !/^ataque$/i.test(s.subs[0].name) ? s.subs[0].name : null;
    else if (/súper|superataque/.test(n) && !r.super) r.super = s.subs[0]?.name || null;
    else if (/^gadgets?/.test(n)) r.gadgets = items(s);
    else if (/^habilidades? estelares?/.test(n)) r.stars = items(s);
    else if (/^hipercarga/.test(n)) { const it = items(s)[0]; if (it) { r.hyper = it.name; r.hyperDesc = it.desc; r.hyperBuff = it.buff; } }
  }
  return r;
}
function kitEnOrder(w) {
  const tree = sectionTree(w), r = { gadgets: [], stars: [] };
  for (const s of tree) {
    const n = s.name.toLowerCase();
    if (n === "gadgets") r.gadgets = s.subs.map(x => x.name);
    else if (n === "star powers") r.stars = s.subs.map(x => x.name);
  }
  return r;
}
// Todas las páginas de la wiki en español que enlazan a la inglesa: nombre inglés → nombre oficial en español.
async function esNames() {
  const map = {}; let cont = {};
  for (let n = 0; n < 40; n++) {
    const q = new URLSearchParams({ action: "query", generator: "allpages", gapnamespace: "0", gaplimit: "500", prop: "langlinks", lllang: "en", lllimit: "500", format: "json", formatversion: "2", ...cont });
    const d = await (await fetch(`${WIKI_ES}?${q}`, UA)).json();
    for (const p of d.query?.pages || []) { const en = p.langlinks?.[0]?.title; if (en && !/[:/]/.test(p.title)) map[en] = p.title; }
    if (!d.continue) break;
    cont = d.continue; await sleep(300);
  }
  return map;
}
async function wikiTexts(api, titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40);
    const d = await (await fetch(`${api}?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(chunk.join("|"))}`, UA)).json();
    const back = new Map([...(d.query.normalized || []), ...(d.query.redirects || [])].map(r => [r.to, r.from]));
    for (const p of d.query.pages || []) { const w = p.revisions?.[0]?.slots?.main?.content; if (!w) continue; let src = p.title; while (back.has(src)) src = back.get(src); out.set(src, w); }
    await sleep(400);
  }
  return out;
}

// ───────── último parche de equilibrio (automático, desde la Brawl Stars Wiki) ─────────
const MONTHS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function dateFrom(title, year, months) {
  const t = title.toLowerCase().replace("novemeber", "november");
  for (let m = 0; m < 12; m++) { const re = new RegExp(`(\\d{1,2})\\s*(?:de\\s*)?${months[m]}|${months[m]}\\s*(\\d{1,2})`); const x = t.match(re); if (x) return `${year}-${String(m + 1).padStart(2, "0")}-${String(x[1] || x[2]).padStart(2, "0")}`; }
  return null;
}
// ¿El cambio mejora o empeora al brawler? Sube un valor "bueno" = mejora; sube un valor "malo" (recarga, tiempo, coste...) = empeora.
const NEG_STAT = /cooldown|reload|decay|delay|wind-?up|charge time|cast time|recarga|retraso|tiempo de carga|self[- ]damage|cost/i;
function verdict(line) {
  const l = line.replace(/,/g, "");
  const m = l.match(/(-?\d+(?:\.\d+)?)\s*%?\s*(?:s|seconds?|segundos?)?\s*(?:→|->|to)\s*(-?\d+(?:\.\d+)?)/i);
  let dir = 0;
  if (m) dir = Math.sign(parseFloat(m[2]) - parseFloat(m[1]));
  else if (/\b(increased|increase|more|aumentad[oa]|aumenta)\b/i.test(l)) dir = 1;
  else if (/\b(reduced|decreased|reduce|less|fewer|reducid[oa]|disminuid[oa])\b/i.test(l)) dir = -1;
  if (!dir) return 0;
  return NEG_STAT.test(l) && !/refund|reduction|reembolso|devoluci/i.test(l) ? -dir : dir;
}
function parseBalance(text, names) {
  const lines = text.split("\n").map(x => x.trim()).filter(Boolean);
  const out = []; let cur = null, mode = null;
  const isName = l => { const u = wclean(l).replace(/[*'"]/g, "").trim().toUpperCase(); return names.has(u) ? u : null; };
  for (const raw of lines) {
    const l = wclean(raw.replace(/^'''|'''$/g, ""));
    if (l.length < 40 && /bug fix|correcci[oó]n(es)? de errores|errores corregidos/i.test(l)) break;
    if (/^(mejoras|buffs)$/i.test(l)) { mode = "buff"; continue; }
    if (/^(debilitaciones|nerfs)$/i.test(l)) { mode = "nerf"; continue; }
    if (/^(cambios|changes|reworks?)$/i.test(l)) { mode = "mix"; continue; }
    const n = isName(l);
    if (n) { cur = { br: n, why: null, items: [], k: mode }; out.push(cur); continue; }
    if (!cur) continue;
    if (/^[*•-]/.test(raw) || /→|->/.test(l)) cur.items.push(l.replace(/^[*•-]\s*/, ""));
    else if (!cur.items.length && !cur.why) cur.why = l;
    else cur.items.push(l);
  }
  for (const c of out) {
    if (!c.k) { const v = c.items.map(verdict); const up = v.filter(x => x > 0).length, dn = v.filter(x => x < 0).length; c.k = up && dn ? "mix" : up ? "buff" : dn ? "nerf" : "mix"; }
  }
  return out.filter(c => c.items.length);
}
async function latestPatch(cfg) {
  const year = new Date().getFullYear();
  const cat = await readJSON(join(DATA, "brawlers.json"), []);
  const names = new Set(cat.map(b => String(b.name).toUpperCase()));
  const get = async (api, page) => { const d = await (await fetch(`${api}?action=parse&prop=wikitext&format=json&formatversion=2&page=${encodeURIComponent(page)}`, UA)).json(); return d.parse?.wikitext || ""; };
  const sections = w => { const re = /^(={2,3})\s*([^=].*?)\s*\1\s*$/gm; const hs = []; let m; while ((m = re.exec(w))) hs.push({ lvl: m[1].length, t: m[2], i: m.index, end: re.lastIndex }); return hs.map((h, k) => { const nx = hs.slice(k + 1).find(x => x.lvl <= h.lvl); return { ...h, body: w.slice(h.end, nx ? nx.i : undefined) }; }); };
  // inglés: primera sección con cambios de equilibrio
  let en = null;
  for (const y of [year, year - 1]) {
    const w = await get(WIKI, `Version History/${y}`); if (!w) continue;
    for (const s of sections(w)) { if (!/balance/i.test(s.body.slice(0, 600)) && !/balance/i.test(s.t)) continue; const ch = parseBalance(s.body, names); if (ch.length >= 2) { en = { title: wclean(s.t), date: dateFrom(s.t, y, MONTHS_EN), changes: ch, url: `https://brawlstars.fandom.com/wiki/Version_History/${y}` }; break; } }
    if (en) break;
  }
  // español: si la wiki en español ya tiene ese mismo parche, se usa su texto oficial
  let es = null;
  try {
    const w = await get(WIKI_ES, `Historial de versiones del juego/${year}`);
    for (const s of sections(w)) { if (!/equilibrio/i.test(s.body.slice(0, 800)) && !/equilibrio/i.test(s.t)) continue; const ch = parseBalance(s.body, names); if (ch.length >= 2) { es = { title: wclean(s.t), date: dateFrom(s.t, year, MONTHS_ES), changes: ch, url: `https://brawlstars.fandom.com/es/wiki/${encodeURIComponent(`Historial de versiones del juego/${year}`)}` }; break; } }
  } catch {}
  if (!en && !es) throw new Error("sin parche reconocible");
  const best = es && (!en || (es.date && en.date && es.date >= en.date)) ? { ...es, lang: "es" } : { ...en, lang: "en" };
  await writeJSON(join(DATA, "patch.json"), { updatedAt: new Date().toISOString(), ...best, other: best.lang === "es" ? null : (es ? { title: es.title, date: es.date } : null) });
  return `${best.lang} ${best.date} ${best.changes.length}`;
}

const KEEP = ["Health", "HealthLabel", "Attack", "AttackLabel", "AttackBullets", "AttackRange", "Reload", "Super", "SuperLabel", "SuperBullets", "SuperRange", "MovementSpeed", "HyperchargeMultiplier", "Gadget1Name", "Gadget1Cooldown", "Gadget2Name", "Gadget2Cooldown", "StarPower1Name", "StarPower1", "StarPower1Label", "StarPower2Name", "StarPower2", "StarPower2Label", "AttackSuperCharge", "Class", "Rarity", "Title"];
// Aspectos de cada brawler desde la plantilla {{Skin Gallery}} de la wiki: nombre, cómo se consigue, rareza y si es limitado.
function parseSkins(w) {
  const i = w.indexOf("{{Skin Gallery"); if (i < 0) return [];
  let d = 0, j = i;
  for (; j < w.length - 1; j++) { const two = w.slice(j, j + 2); if (two === "{{") { d++; j++; } else if (two === "}}") { d--; j++; if (!d) break; } }
  const body = w.slice(i + 2, j - 1), parts = []; let cur = "", dd = 0;
  for (let k = 0; k < body.length; k++) { const c = body[k], two = body.slice(k, k + 2); if (two === "{{" || two === "[[") { dd++; cur += two; k++; continue; } if (two === "}}" || two === "]]") { dd--; cur += two; k++; continue; } if (c === "|" && !dd) { parts.push(cur); cur = ""; continue; } cur += c; }
  parts.push(cur);
  const kv = {}; for (const p of parts) { const m = p.match(/^\s*([A-Za-z]+?)(P?\d+)\s*=\s*([\s\S]*)$/); if (m) (kv[m[2]] ||= {})[m[1]] = m[3].trim(); }
  const clean = v => String(v || "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{[^}]*\}\}/g, "").replace(/<[^>]+>/g, "").replace(/'''?/g, "").replace(/\s+/g, " ").trim();
  return Object.entries(kv).filter(([, x]) => x.Name).map(([id, x]) => {
    const cost = String(x.Cost || ""), flag = (cost.match(/'''([A-Z])'''/) || [])[1] || null;
    return [clean(x.Name), clean(cost.replace(/•?\s*'''[A-Z]'''/g, "")), clean(x.Rarity) || null, flag, id.startsWith("P") ? 1 : 0];
  });
}

// Consejos de la comunidad: viñetas de la sección «Tips» (inglés) o «Consejos» (español) de la wiki
function wikiTips(w, es) {
  const m = w.match(es ? /^==\s*Consejos\s*==\s*$/mi : /^==\s*Tips\s*==\s*$/mi); if (!m) return [];
  const rest = w.slice(w.indexOf(m[0]) + m[0].length), end = rest.search(/^==[^=]/m), sec = end < 0 ? rest : rest.slice(0, end);
  const clean = v => v.replace(/\{\{(?:[^{}|]*\|)*([^{}|]*)\}\}/g, (x, last) => /^\d+$|^\s*$/.test(last) ? "" : last)
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return sec.split("\n").filter(l => /^\*[^*]/.test(l)).map(l => clean(l.replace(/^\*\s*/, ""))).filter(x => x.length > 20).slice(0, 14).map(x => x.length > 420 ? x.slice(0, 417).replace(/\s\S*$/, "") + "…" : x);
}

async function updateWiki() {
  const fp = join(DATA, "wiki.json"), old = await readJSON(fp, { at: null, b: {} });
  if (old.v === 6 && old.at && Date.now() - new Date(old.at) < 20 * 3600e3) return "skip";
  const info = await readJSON(join(DATA, "brawlers-info.json"), []), cat = await readJSON(join(DATA, "brawlers.json"), []);
  const tc = s => String(s).toLowerCase().replace(/(^|[\s\-.&])([a-z0-9])/g, (m, a, c) => a + c.toUpperCase());
  const names = [...new Set([...info.map(b => b.name), ...cat.map(b => tc(b.name)).filter(n => !info.some(i => i.name.toUpperCase() === n.toUpperCase()))])];
  const out = {}, skins = {};
  for (let i = 0; i < names.length; i += 40) {
    const chunk = names.slice(i, i + 40);
    const u = `${WIKI}?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(chunk.join("|"))}`;
    const res = await fetch(u, { headers: { "User-Agent": "CopaACopa/1.0 (fan site; github.com/youniversesvideo/copa-a-copa)" } });
    if (!res.ok) throw new Error("wiki " + res.status);
    const d = await res.json();
    const redir = new Map([...(d.query.normalized || []), ...(d.query.redirects || [])].map(r => [r.to, r.from]));
    for (const p of d.query.pages || []) {
      const w = p.revisions?.[0]?.slots?.main?.content; if (!w) continue;
      let src = p.title; while (redir.has(src)) src = redir.get(src);
      const key = (names.find(n => n.toLowerCase() === src.toLowerCase()) || names.find(n => n.toLowerCase() === p.title.toLowerCase()) || p.title).toUpperCase();
      const ib = infobox(w), sec = sections(w), stats = {};
      try { const sk = parseSkins(w); if (sk.length) skins[key] = sk; } catch {}
      let tipsEn = []; try { tipsEn = wikiTips(w, false); } catch {}
      for (const k of KEEP) { const v = ib[k] ?? ib[k + "1"] ?? ib[k.replace(/^(Attack|Super|Health)(Label)?$/, "$1$21")]; if (v) stats[k] = v; }
      out[key] = { page: p.title, order: kitEnOrder(w), stats, attack: sec.attack, super: sec.super, hyper: sec.hyper, hyperDesc: sec.hyperDesc || null, hyperBuff: sec.hyperBuff || null, tips: tipsEn, abil: sec.abil };
    }
    await sleep(500);
  }
  if (Object.keys(out).length < 20) throw new Error("wiki: muy pocos brawlers (" + Object.keys(out).length + ")");
  let esMap = {};
  try {
    esMap = await esNames();
    const pages = Object.values(out).map(b => esMap[b.page] || b.page);
    const txt = await wikiTexts(WIKI_ES, [...new Set(pages)]);
    for (const b of Object.values(out)) {
      const w = txt.get(esMap[b.page] || b.page); if (!w) continue;
      const k = kitEs(w), es = { attack: k.attack, super: k.super, hyper: k.hyper, hyperDesc: k.hyperDesc, hyperBuff: k.hyperBuff, abil: {} };
      try { const tp = wikiTips(w, true); if (tp.length) es.tips = tp; } catch {}
      b.order.gadgets.forEach((n, i) => { if (k.gadgets[i]) es.abil[n.toLowerCase()] = k.gadgets[i]; });
      b.order.stars.forEach((n, i) => { if (k.stars[i]) es.abil[n.toLowerCase()] = k.stars[i]; });
      b.es = es;
    }
  } catch (e) { console.error("✗ wiki es", e.message); }
  // nombres oficiales en español de mapas, modos y brawlers
  const all = await readJSON(join(DATA, "maps-all.json"), { list: [] });
  const keepNames = new Set([...all.list.map(m => m.name), ...Object.values(out).map(b => b.page), ...all.list.map(m => m.mode).filter(Boolean)]);
  const esn = {}; for (const [en, es] of Object.entries(esMap)) if (keepNames.has(en) && es !== en) esn[en] = es;
  await writeJSON(fp, { v: 6, at: new Date().toISOString(), src: "https://brawlstars.fandom.com", names: esn, b: out });
  if (Object.keys(skins).length > 20) await writeJSON(join(DATA, "skins.json"), { at: new Date().toISOString(), b: skins });
  // nombres oficiales compactos para toda la web (mapas y habilidades)
  const ab = {};
  for (const b of Object.values(out)) {
    if (!b.es) continue;
    for (const k of ["attack", "super", "hyper"]) if (b[k] && b.es[k]) ab[b[k]] = b.es[k];
    for (const [en, v] of Object.entries(b.es.abil || {})) { const orig = [...(b.order.gadgets || []), ...(b.order.stars || [])].find(n => n.toLowerCase() === en); if (orig && v.name) ab[orig] = v.name; }
  }
  await writeJSON(join(DATA, "names-es.json"), { maps: esn, ab });
  return Object.keys(out).length;
}

// Mejores jugadores del mundo con cada brawler (ranking oficial). Cada ~6 h.
async function updateBrawlerRanks() {
  const fp = join(DATA, "rankings", "brawlers.json"), old = await readJSON(fp, { at: null, b: {} });
  if (!process.env.FORCE_PROS && old.at && Date.now() - new Date(old.at) < 6 * 3600e3) return "skip";
  const cat = await readJSON(join(DATA, "brawlers.json"), []);
  const b = { ...old.b };
  for (const x of cat) {
    try { const r = await api(`/rankings/global/brawlers/${x.id}?limit=10`); b[x.id] = (r.items || []).map(p => ({ rank: p.rank, tag: p.tag, name: p.name, trophies: p.trophies, club: p.club?.name || null, icon: p.icon?.id ?? null })); }
    catch (e) { console.error("✗ ranking brawler", x.id, e.message); }
  }
  await writeJSON(fp, { at: new Date().toISOString(), b });
  return Object.keys(b).length;
}

// Estadísticas propias de la app: todas las partidas que recoge (pros, clubes y jugadores seguidos) de los últimos 7 días.
async function updateStats(cfg) {
  const { readdir } = await import("node:fs/promises");
  const since = Date.now() - 7 * 864e5, seen = new Set(), all = [];
  const add = (tag, list) => { for (const b of list || []) { if (!b.br || parseBT(b.t).getTime() < since || b.bot?.[0] || b.bot?.[1]) continue; const k = tag + b.t; if (seen.has(k)) continue; seen.add(k); all.push(b); } };
  const players = new Set();
  try { for (const f of await readdir(join(DATA, "pros"))) if (/^[0-9A-Z]+\.json$/.test(f) && f !== "summary.json") { const p = await readJSON(join(DATA, "pros", f), null); if (p) { players.add(p.tag); add(p.tag, p.battles); } } } catch {}
  try { for (const f of await readdir(join(DATA, "clubs"))) if (f.endsWith("-battles.json")) { const o = await readJSON(join(DATA, "clubs", f), {}); for (const [tag, bs] of Object.entries(o)) { players.add(tag); add(tag, bs); } } } catch {}
  for (const t of cfg.tags || []) { const id = normTag(t); players.add("#" + id); add("#" + id, await readJSON(join(DATA, id, "battles.json"), [])); }
  const agg = (list) => { const m = new Map(); for (const b of list) { const k = b.br.name, x = m.get(k) || { name: k, n: 0, w: 0, tc: 0 }; x.n++; x.w += isWin(b) ? 1 : 0; x.tc += b.tc || 0; m.set(k, x); } return [...m.values()].sort((a, b) => b.n - a.n); };
  const build = list => {
    const byMap = {}, byMode = {};
    for (const b of list) { const mode = b.mode || b.ev?.mode || "unknown"; (byMode[mode] ??= []).push(b); if (b.ev?.map) (byMap[b.ev.map] ??= { mode, list: [] }).list.push(b); }
    return { games: list.length, brawlers: agg(list),
      modes: Object.fromEntries(Object.entries(byMode).map(([m, l]) => [m, { n: l.length, top: agg(l).slice(0, 15) }])),
      maps: Object.fromEntries(Object.entries(byMap).map(([k, v]) => [k, { mode: v.mode, n: v.list.length, top: agg(v.list).slice(0, 15) }])) };
  };
  // formato real de cada evento (equipos x jugadores), útil para modos poco documentados
  const formats = {};
  for (const b of all) { const m = b.ev?.mode; if (!m || !b.ts) continue; formats[m] ??= {}; formats[m][b.ts] = (formats[m][b.ts] || 0) + 1; }
  const cs = await crawlStats().catch(() => null);
  const pool = Object.keys(await readJSON(join(CRAWL, "pool.json"), {})).length;
  if (cs && cs.all.games >= 500) {
    await writeJSON(join(DATA, "stats.json"), { updatedAt: new Date().toISOString(), days: cs.days, source: "crawl", players: pool, ...cs.all, split: { trophy: cs.trophy, ranked: cs.ranked }, formats });
    const hf = join(DATA, "stats-history.json"), hist = await readJSON(hf, {}), day = new Date().toISOString().slice(0, 10);
    const snap = x => Object.fromEntries((x.brawlers || []).map(b => [b.name, [b.n, b.w]]));
    hist[day] = { all: snap(cs.all), t: snap(cs.trophy), r: snap(cs.ranked) };
    await writeJSON(hf, Object.fromEntries(Object.keys(hist).sort().slice(-60).map(d => [d, hist[d]])));
    return cs.all.games;
  }
  await writeJSON(join(DATA, "stats.json"), {
    updatedAt: new Date().toISOString(), days: 7, players: players.size,
    ...build(all), split: { trophy: build(all.filter(b => b.type === "ranked")), ranked: build(all.filter(b => b.type === "soloRanked")) }, formats
  });
  return all.length;
}


// ───────── Rastreo de partidas (estadísticas de la comunidad) ─────────
// De cada partida por equipos con resultado se sacan los brawlers de los dos equipos (ganadores y perdedores),
// así un solo historial da hasta 6 (o 10) datos. Los jugadores de esas partidas se añaden a una cola para seguir rastreando.
const CRAWL = join(DATA, "crawl");
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
function teamMatch(raw) {
  const b = raw.battle; if (!b?.teams || !b.result || b.result === "draw") return null;
  const ty = b.type === "soloRanked" ? "r" : b.type === "ranked" ? "t" : null; if (!ty) return null;
  return { ty, b };
}
// Bots: la API los devuelve sin tag real; se filtran para no ensuciar las estadísticas.
const isBot = isBotP;
function harvest(items, ownTag, ctx) {
  for (const raw of items || []) {
    const tm = teamMatch(raw); if (!tm) continue;
    const { ty, b } = tm;
    for (const p of b.teams.flat()) if (p.name === "Brawler" && p.tag && !(p.tag in BOTC)) (ctx.named ||= new Set()).add(p.tag);
    if (b.teams.flat().some(isBot)) { ctx.botMatches = (ctx.botMatches || 0) + 1; continue; }
    if (ty === "t") { const trs = b.teams.flat().map(p => p.brawler?.trophies).filter(x => typeof x === "number"); if (trs.length && trs.reduce((a, c) => a + c, 0) / trs.length < 800) { ctx.lowMatches = (ctx.lowMatches || 0) + 1; continue; } }
    const t = parseBT(raw.battleTime); if (Date.now() - t.getTime() > 7 * 864e5) continue;
    const tags = b.teams.flat().map(p => p.tag).sort();
    const key = h32(raw.battleTime + tags.join(""));
    if (ctx.seen.has(key)) continue;
    ctx.seen.add(key); ctx.newSeen.push(key);
    const myTeam = b.teams.findIndex(team => team.some(p => p.tag === "#" + ownTag));
    if (myTeam < 0) continue;
    const win = b.result === "victory";
    const day = dayIn(t, "UTC");
    const mode = b.mode || raw.event?.mode || "unknown", map = raw.event?.map || null;
    const A = (ctx.agg[day] ??= { r: { n: 0 }, t: { n: 0 } })[ty];
    A.n++; const mn = A.mn ||= {}; mn[mode] = (mn[mode] || 0) + 1; if (map) { const pn = A.pn ||= {}; pn[map] = (pn[map] || 0) + 1; }
    if (b.teams.length === 2) {
      const V = A.v ||= {};
      const [t0, t1] = b.teams, w0 = (myTeam === 0) === win ? 1 : 0;
      for (const p of t0) for (const q of t1) {
        const a = p.brawler?.name, c = q.brawler?.name; if (!a || !c || isBot(p) || isBot(q)) continue;
        const x = (V[a] ||= {})[c] ||= [0, 0]; x[0]++; x[1] += w0;
        const y = (V[c] ||= {})[a] ||= [0, 0]; y[0]++; y[1] += 1 - w0;
      }
    }
    b.teams.forEach((team, i) => {
      const w = (i === myTeam) === win ? 1 : 0;
      for (const p of team) {
        const name = p.brawler?.name; if (!name || isBot(p)) continue;
        const inc = (o, k) => { const x = o[k] ||= [0, 0]; x[0]++; x[1] += w; };
        inc(A.b ||= {}, name);
        inc((A.m ||= {})[mode] ||= {}, name);
        if (map) { inc((A.p ||= {})[map] ||= {}, name); (A.pm ||= {})[map] = mode; }
        if (isBot(p)) continue;
        if (ty === "r") ctx.foundR.add(p.tag); else if ((p.brawler?.trophies ?? 0) >= 750) ctx.found.add(p.tag);
      }
    });
  }
}
async function crawl(cfg, seedLogs) {
  const stF = join(CRAWL, "state.json"), st = await readJSON(stF, { per: cfg.crawlPerRun ?? 300 });
  if (st.v !== 2) { // los datos anteriores contaban partidas con bots: se empiezan de cero una vez
    const { readdir, unlink } = await import("node:fs/promises");
    for (const f of await readdir(CRAWL).catch(() => [])) if (/^agg-|^seen\.json$/.test(f)) await unlink(join(CRAWL, f)).catch(() => {});
    st.v = 2;
  }
  const maxPer = cfg.crawlMax ?? 1500, minPer = cfg.crawlMin ?? 100;
  const per = Math.max(minPer, Math.min(maxPer, st.per || cfg.crawlPerRun || 300)), conc = cfg.crawlConcurrency ?? 6;
  let limited = 0;
  const poolF = join(CRAWL, "pool.json"), seenF = join(CRAWL, "seen.json");
  const pool = await readJSON(poolF, {}); // tag → último rastreo (ms) o 0
  const seenD = await readJSON(seenF, {}); // día → [claves]
  const today = new Date().toISOString().slice(0, 10);
  for (const d of Object.keys(seenD)) if (Date.now() - new Date(d) > 8 * 864e5) delete seenD[d];
  const ctx = { seen: new Set(Object.values(seenD).flat()), newSeen: [], agg: {}, found: new Set(), foundR: new Set() };
  for (const [tag, items] of seedLogs) harvest(items, tag, ctx);
  const excl = new Set((cfg.crawlExclude || []).map(t => "#" + normTag(t)));
  const addFound = () => { for (const t of ctx.foundR) if (!excl.has(t) && (!(t in pool) || pool[t] === 0)) pool[t] = -1; for (const t of ctx.found) if (!excl.has(t) && !(t in pool)) pool[t] = 0; ctx.found.clear(); ctx.foundR.clear(); };
  addFound();
  for (const t of excl) delete pool[t];
  const queue = Object.entries(pool).sort((a, b) => a[1] - b[1]).slice(0, per).map(([t]) => t);
  let ok = 0, fail = 0, i = 0;
  const worker = async () => {
    while (i < queue.length) {
      const tag = queue[i++], id = normTag(tag);
      try { const log = await api(`/players/${enc(id)}/battlelog`); const before = ctx.foundR.size; harvest(log.items, id, ctx); const rankedPlayer = (log.items || []).some(x => x.battle?.type === "soloRanked"); pool[tag] = Date.now() - (rankedPlayer ? 6 * 3600e3 : 0); ok++; }
      catch (e) { pool[tag] = Date.now(); fail++; if (/HTTP 404/.test(e.message)) delete pool[tag]; if (/HTTP 429|HTTP 403|HTTP 503/.test(e.message)) { limited++; await sleep(3000 * Math.min(limited, 5)); if (limited >= 25) i = queue.length; } }
      addFound();
    }
  };
  await Promise.all(Array.from({ length: conc }, worker));
  // limita la cola: quita los más antiguos ya rastreados si pasa del máximo
  const max = cfg.crawlPool ?? 20000, ent = Object.entries(pool);
  if (ent.length > max) {
    // primero se descartan jugadores de copas aún sin visitar; luego los visitados hace más tiempo
    let extra = ent.length - max;
    for (const [t, v] of ent) { if (!extra) break; if (v === 0) { delete pool[t]; extra--; } }
    if (extra) for (const [t] of Object.entries(pool).filter(([, v]) => v > 0).sort((a, b) => a[1] - b[1]).slice(0, extra)) delete pool[t];
    if (Object.keys(pool).length > max) { let more = Object.keys(pool).length - max; for (const [t, v] of Object.entries(pool)) { if (!more) break; if (v === -1) { delete pool[t]; more--; } } }
  }
  seenD[today] = [...(seenD[today] || []), ...ctx.newSeen];
  // ritmo adaptativo: si la API empieza a limitar, se baja a la mitad; si todo va bien, se sube un 10 %
  const rate = (ok + fail) ? fail / (ok + fail) : 0;
  st.per = limited >= 5 || rate > 0.05 ? Math.round(per / 2) : rate < 0.01 ? Math.round(per * 1.1) : per;
  st.per = Math.max(minPer, Math.min(maxPer, st.per)); st.last = { at: new Date().toISOString(), per, ok, fail, limited };
  await writeJSON(stF, st);
  await writeJSON(poolF, pool); await writeJSON(seenF, seenD);
  // suma los agregados nuevos a los ficheros por día
  const merge = (dst, src) => { for (const [k, v] of Object.entries(src)) { if (Array.isArray(v)) { const x = dst[k] ||= [0, 0]; x[0] += v[0]; x[1] += v[1]; } else if (typeof v === "object") merge(dst[k] ||= {}, v); else if (k === "n") dst.n = (dst.n || 0) + v; else dst[k] = v; } };
  for (const [day, a] of Object.entries(ctx.agg)) { const f = join(CRAWL, "agg-" + day + ".json"); const cur = await readJSON(f, {}); merge(cur, a); await writeJSON(f, cur); }
  // borra días viejos
  const { readdir, unlink } = await import("node:fs/promises");
  for (const f of await readdir(CRAWL)) { const m = f.match(/^agg-(\d{4}-\d{2}-\d{2})\.json$/); if (m && Date.now() - new Date(m[1]) > 8 * 864e5) await unlink(join(CRAWL, f)); }
  CRAWL_NAMED = ctx.named || new Set();
  return { ok, fail, limited, per, next: st.per, pool: Object.keys(pool).length, matches: ctx.newSeen.length - (ctx.botMatches || 0) - (ctx.lowMatches || 0), botMatches: ctx.botMatches || 0, lowMatches: ctx.lowMatches || 0 };
}
// Junta los últimos 7 días del rastreo en stats.json (mismo formato que usa la web).
async function crawlStats() {
  const { readdir } = await import("node:fs/promises");
  const tot = { r: { n: 0 }, t: { n: 0 } };
  const merge = (dst, src) => { for (const [k, v] of Object.entries(src)) { if (Array.isArray(v)) { const x = dst[k] ||= [0, 0]; x[0] += v[0]; x[1] += v[1]; } else if (typeof v === "object") merge(dst[k] ||= {}, v); else if (k === "n") dst.n = (dst.n || 0) + v; else dst[k] = v; } };
  let files = [];
  try { files = (await readdir(CRAWL)).filter(f => /^agg-/.test(f)).sort().slice(-7); } catch {}
  for (const f of files) { const a = await readJSON(join(CRAWL, f), {}); for (const ty of ["r", "t"]) if (a[ty]) merge(tot[ty], a[ty]); }
  const list = o => Object.entries(o || {}).map(([name, [n, w]]) => ({ name, n, w })).sort((a, b) => b.n - a.n);
  const build = A => ({
    games: A.n || 0, brawlers: list(A.b),
    modes: Object.fromEntries(Object.entries(A.m || {}).map(([m, o]) => [m, { n: A.mn?.[m] || 0, top: list(o).slice(0, 40) }])),
    maps: Object.fromEntries(Object.entries(A.p || {}).map(([k, o]) => [k, { mode: A.pm?.[k] || null, n: A.pn?.[k] || 0, top: list(o).slice(0, 40) }]))
  });
  const all = { n: (tot.r.n || 0) + (tot.t.n || 0) }; for (const ty of ['r', 't']) merge(all, { b: tot[ty].b || {}, m: tot[ty].m || {}, p: tot[ty].p || {}, pm: tot[ty].pm || {}, mn: tot[ty].mn || {}, pn: tot[ty].pn || {} });
  for (const ty of ['r', 't']) merge(all, { v: tot[ty].v || {} });
  const mu = V => Object.fromEntries(Object.entries(V || {}).map(([a, o]) => [a, Object.fromEntries(Object.entries(o).filter(([, x]) => x[0] >= 20))]).filter(([, o]) => Object.keys(o).length));
  await writeJSON(join(DATA, "matchups.json"), { updatedAt: new Date().toISOString(), days: files.length, all: mu(all.v), trophy: mu(tot.t.v), ranked: mu(tot.r.v) });
  return { all: build(all), trophy: build(tot.t), ranked: build(tot.r), days: files.length };
}

// Seguimiento de los miembros del club: partidas de la última semana (cada ~2 h).
async function updateClubMembers(ct, cfg) {
  const id = normTag(ct);
  const club = await readJSON(join(DATA, "clubs", id + ".json"), null);
  if (!club) return 0;
  const fp = join(DATA, "clubs", id + "-battles.json");
  const store = await readJSON(fp, {});
  const out = {};
  for (const m of club.members) {
    const tag = normTag(m.tag);
    try { const log = await api(`/players/${enc(tag)}/battlelog`); SEEDS.push([tag, log.items]); out[m.tag] = mergeBattles(store[m.tag] || [], log.items, tag, 8); }
    catch (e) { out[m.tag] = store[m.tag] || []; }
  }
  await writeJSON(fp, out);
  const since = Date.now() - 7 * 864e5, today0 = new Date(dayIn(new Date(), cfg.timezone) + "T00:00:00").getTime();
  const sum = {};
  for (const [tag, bs] of Object.entries(out)) {
    const wk = bs.filter(b => parseBT(b.t).getTime() >= since), td = bs.filter(b => parseBT(b.t).getTime() >= today0);
    const fav = Object.entries(wk.reduce((a, b) => (b.br && (a[b.br.name] = (a[b.br.name] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    sum[tag] = { g7: wk.length, w7: wk.filter(isWin).length, tc7: wk.reduce((x, b) => x + (b.tc || 0), 0), g1: td.length, w1: td.filter(isWin).length, tc1: td.reduce((x, b) => x + (b.tc || 0), 0), fav, last: bs[0]?.t || null };
  }
  await writeJSON(join(DATA, "clubs", id + "-week.json"), { updatedAt: new Date().toISOString(), members: sum });
  return Object.keys(out).length;
}

// Rankings y pros: cada ~2 horas para no abusar del proxy gratuito.
const SEEDS = [];
let CRAWL_NAMED = new Set();
async function updatePros(cfg) {
  const pm = join(DATA, "pros", "meta.json");
  const last = await readJSON(pm, { lastRun: null });
  if (!process.env.FORCE_PROS && last.lastRun && Date.now() - new Date(last.lastRun) < 110 * 60e3) return "skip";
  const slimRank = r => (r.items || []).map(p => ({ rank: p.rank, tag: p.tag, name: p.name, trophies: p.trophies, club: p.club?.name || null, icon: p.icon?.id ?? null }));
  const global = slimRank(await api("/rankings/global/players?limit=200"));
  await writeJSON(join(DATA, "rankings", "global.json"), global);
  let local = [];
  if (cfg.country) { try { local = slimRank(await api(`/rankings/${encodeURIComponent(cfg.country)}/players?limit=200`)); await writeJSON(join(DATA, "rankings", cfg.country + ".json"), local); } catch (e) { console.error("✗ ranking", cfg.country, e.message); } }

  const slimClubs = r => (r.items || []).map(c => ({ rank: c.rank, tag: c.tag, name: c.name, trophies: c.trophies, members: c.memberCount ?? null, badge: c.badgeId ?? null }));
  try { await writeJSON(join(DATA, "rankings", "clubs-global.json"), slimClubs(await api("/rankings/global/clubs?limit=200"))); } catch (e) { console.error("✗ ranking clubes", e.message); }
  if (cfg.country) { try { await writeJSON(join(DATA, "rankings", "clubs-" + cfg.country + ".json"), slimClubs(await api(`/rankings/${encodeURIComponent(cfg.country)}/clubs?limit=200`))); } catch (e) { console.error("✗ ranking clubes país", e.message); } }

  const wanted = new Map();
  for (const t of cfg.pros || []) wanted.set(normTag(t), null);
  for (const p of global.slice(0, cfg.topPros)) wanted.set(normTag(p.tag), p);
  for (const p of local.slice(0, cfg.topLocal || 0)) if (!wanted.has(normTag(p.tag))) wanted.set(normTag(p.tag), { ...p, local: true });
  const pros = [];
  for (const [tag, rk] of wanted) {
    try {
      const f = join(DATA, "pros", tag + ".json");
      const old = await readJSON(f, { battles: [] });
      let info = rk ? { name: rk.name, trophies: rk.trophies, club: rk.club, rank: rk.local ? null : rk.rank, rankLocal: rk.local ? rk.rank : (local.find(x => normTag(x.tag) === tag)?.rank ?? null) } : null;
      if (!info) { const p = await api(`/players/${enc(tag)}`); info = { name: p.name, trophies: p.trophies, club: p.club?.name || null, rank: global.find(g => normTag(g.tag) === tag)?.rank ?? null }; }
      const log = await api(`/players/${enc(tag)}/battlelog`);
      SEEDS.push([tag, log.items]);
      const battles = mergeBattles(old.battles || [], log.items, tag, 7);
      let profile = old.profile || null;
      if (!profile || !old.profAt || Date.now() - new Date(old.profAt) > 12 * 3600e3) {
        try { const p = await api(`/players/${enc(tag)}`); profile = { clubTag: p.club?.tag || null, icon: p.icon?.id ?? null, exp: p.expLevel ?? null, ranked: p.rankedRankName || null, rankedRank: p.rankedRank ?? null, top: (p.brawlers || []).sort((a, b) => b.trophies - a.trophies).slice(0, 12).map(b => ({ id: b.id, name: b.name, trophies: b.trophies, power: b.power })) }; old.profAt = new Date().toISOString(); } catch (e) { console.error("✗ perfil pro", tag, e.message); }
      }
      if (profile?.clubTag) info.clubTag = profile.clubTag;
      await writeJSON(f, { tag: "#" + tag, ...info, profile, profAt: old.profAt || null, battles });
      pros.push({ tag: "#" + tag, ...info, battles });
    } catch (e) { console.error("✗ pro", tag, e.message); }
  }
  // Lo que juegan los pros (últimos 7 días): elecciones y % de victorias por brawler, modo y mapa.
  // Se separan partidas de copas (type "ranked" en la API) y de clasificatoria ("soloRanked").
  const since = Date.now() - 7 * 864e5;
  const top = (o, n = 10) => Object.values(o).sort((a, b) => b.n - a.n).slice(0, n);
  const agg = keep => {
    const picks = new Map(), byMode = {}, byMap = {}, byBr = {}; let total = 0;
    for (const p of pros) for (const b of p.battles) {
      if (!b.br || parseBT(b.t).getTime() < since || !keep(b) || b.bot?.[0] || b.bot?.[1]) continue;
      total++;
      const k = b.br.name, w = isWin(b) ? 1 : 0;
      byBr[k] ??= {}; const pb = byBr[k][p.tag] || { tag: p.tag, name: p.name, n: 0, w: 0 }; pb.n++; pb.w += w; byBr[k][p.tag] = pb;
      const x = picks.get(k) || { name: k, n: 0, w: 0 }; x.n++; x.w += w; picks.set(k, x);
      const m = b.mode || b.ev?.mode || "unknown"; byMode[m] ??= {}; const y = byMode[m][k] || { name: k, n: 0, w: 0 }; y.n++; y.w += w; byMode[m][k] = y;
      if (b.ev?.map) { const mk = b.ev.map; byMap[mk] ??= { mode: m, b: {} }; const z = byMap[mk].b[k] || { name: k, n: 0, w: 0 }; z.n++; z.w += w; byMap[mk].b[k] = z; }
    }
    return {
      games: total, picks: [...picks.values()].sort((a, b) => b.n - a.n),
      byMode: Object.fromEntries(Object.entries(byMode).map(([m, o]) => [m, top(o)])),
      byMap: Object.fromEntries(Object.entries(byMap).map(([k, v]) => [k, { mode: v.mode, top: top(v.b, 8) }])),
      byBrawler: Object.fromEntries(Object.entries(byBr).map(([k, v]) => [k, Object.values(v).sort((a, b) => b.n - a.n).slice(0, 8)]))
    };
  };
  const A = agg(() => true), T = agg(b => b.type === "ranked"), R = agg(b => b.type === "soloRanked");
  await writeJSON(join(DATA, "pros", "summary.json"), {
    updatedAt: new Date().toISOString(),
    pros: pros.map(p => ({ tag: p.tag, name: p.name, trophies: p.trophies, club: p.club, clubTag: p.clubTag || null, rank: p.rank, rankLocal: p.rankLocal ?? null, games: p.battles.length, ranked: p.battles.filter(b => b.type === "soloRanked").length, wr: p.battles.length ? Math.round(p.battles.filter(isWin).length / p.battles.length * 100) : null, fav: Object.entries(p.battles.reduce((a, b) => (b.br && (a[b.br.name] = (a[b.br.name] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0]?.[0] || null })),
    days: 7, ...A, split: { trophy: T, ranked: R }
  });
  const ph = await readJSON(join(DATA, "pros", "history.json"), { days: {} });
  const snap = x => Object.fromEntries(x.picks.map(y => [y.name, [y.n, y.w]]));
  const today = dayIn(new Date(), cfg.timezone);
  ph.days[today] = snap(A); ph.daysT = { ...(ph.daysT || {}), [today]: snap(T) }; ph.daysR = { ...(ph.daysR || {}), [today]: snap(R) };
  for (const k of ["days", "daysT", "daysR"]) ph[k] = Object.fromEntries(Object.keys(ph[k]).sort().slice(-45).map(d => [d, ph[k][d]]));
  await writeJSON(join(DATA, "pros", "history.json"), ph);
  await writeJSON(pm, { lastRun: new Date().toISOString() });
  return pros.length;
}


// ───────── estado de las fuentes y copia local de imágenes ─────────
const STATUS = {};
const mark = (k, ok, msg) => { STATUS[k] = ok ? { ok: new Date().toISOString() } : { err: String(msg || "error").slice(0, 160), at: new Date().toISOString() }; };
async function writeStatus() {
  const f = join(DATA, "status.json"), old = await readJSON(f, {});
  for (const [k, v] of Object.entries(STATUS)) old[k] = v.ok ? { ok: v.ok, ...(v.info ? { info: v.info } : {}) } : { ...(old[k] || {}), err: v.err, errAt: v.at };
  await writeJSON(f, old);
}
async function mirrorImages() {
  const { access } = await import("node:fs/promises");
  const cat = await readJSON(join(DATA, "brawlers.json"), []), gm = await readJSON(join(DATA, "gamemodes.json"), {});
  const paths = [...cat.map(b => `brawlers/borderless/${b.id}.png`), ...Object.values(gm).map(m => m?.id && `game-modes/regular/${m.id}.png`).filter(Boolean),
    ...["Bronze", "Silver", "Gold", "Diamond", "Mythic", "Legendary", "Masters", "Pro"].map(n => `ranked/regular/${n}.png`), ...Array.from({ length: 22 }, (_, i) => `ranked/tiered/${58000000 + i}.png`), "game-modes/regular/48000024.png", "game-modes/regular/48000045.png", "game-modes/regular/48000031.png"];
  let got = 0;
  // iconos del juego desde la Brawl Stars Wiki (se guardan una vez con un nombre propio)
  const UI_FILES = { trophy: "Icon trophy.png", power: "Icon-Power Point.png", rank: "Ranked.png", hard: "Crying Skull-Spray.png", easy: "Card-Goat Mode.png", mates: "Handshake-Spray.png", bot: "Mini Bot-pfp.png", tip2: "Icon-Daily Quest.png", help: "Question Mark.png", luck: "Icon-Starr Drop.png", fire: "Card-Burn.png", health: "Card-Health.png", damage: "Card-Damage.png", super: "Card-Super.png", range: "Card-Range.png", reload: "Card-Reload.png", speed: "Card-Speed.png", gadget: "Card-Gadget.png", hyper: "Full-Hypercharge.png", hyper2: "Hypercharge Unleashed.png", supercharge: "Card-Super Charge.png", record: "Icon-Record.png", shield: "Card-Shield.png", star: "Star Power.png", buffie: "Icon-Buffie.png" };
  const { access: acc2 } = await import("node:fs/promises");
  const missing = [];
  for (const [k, f] of Object.entries(UI_FILES)) { try { await acc2(join(DATA, "img", "ui", k + ".png")); } catch { missing.push([k, f]); } }
  if (missing.length) {
    const d = await (await fetch(`${WIKI}?action=query&prop=imageinfo&iiprop=url&iiurlwidth=96&format=json&formatversion=2&titles=${encodeURIComponent(missing.map(([, f]) => "File:" + f).join("|"))}`, { headers: { "User-Agent": "CopaACopa/1.0 (fan site)" } })).json();
    const norm = new Map((d.query.normalized || []).map(n => [n.to, n.from]));
    for (const pg of d.query.pages || []) {
      const u = pg.imageinfo?.[0]?.thumburl || pg.imageinfo?.[0]?.url; if (!u) continue;
      const title = (norm.get(pg.title) || pg.title).replace(/^File:/, "");
      const k = missing.find(([, f]) => f === title || f.replace(/ /g, "_") === title.replace(/ /g, "_"))?.[0]; if (!k) continue;
      try { const r = await fetch(u, { headers: { "User-Agent": "CopaACopa/1.0 (fan site)" } }); if (!r.ok) continue; const f = join(DATA, "img", "ui", k + ".png"); await mkdir(dirname(f), { recursive: true }); await writeFile(f, Buffer.from(await r.arrayBuffer())); got++; } catch {}
    }
  }
  for (const p of paths) {
    const f = join(DATA, "img", p);
    try { await access(f); continue; } catch {}
    try { const r = await fetch("https://cdn.brawlify.com/" + p); if (!r.ok) continue; await mkdir(dirname(f), { recursive: true }); await writeFile(f, Buffer.from(await r.arrayBuffer())); got++; } catch {}
  }
  return got;
}




async function verifyBots(cfg, extra) {
  const cand = new Set(extra || []);
  for (const t of extra || []) NAMED.add(t);
  for (const [, items] of SEEDS) for (const it of items || []) for (const p of [...(it.battle?.players || []), ...((it.battle?.teams || []).flat())]) if (p?.name === "Brawler" && p.tag) NAMED.add(p.tag);
  const lowFirst = [];
  for (const [, items, own] of SEEDS) for (const it of items || []) for (const p of [...(it.battle?.players || []), ...((it.battle?.teams || []).flat())]) {
    if (!p?.tag || p.tag in BOTC) continue;
    const tr = (p.brawler || p.brawlers?.[0])?.trophies ?? 9999;
    if (own && it.battle?.type === "ranked" && tr < 1000) lowFirst.push(p.tag); else if (p.name === "Brawler") cand.add(p.tag);
  }
  for (const t of lowFirst.reverse()) { cand.delete(t); cand.add(t); }
  const list = [...cand].reverse().filter(t => !(t in BOTC)).slice(0, cfg.botChecks ?? 300);
  let bots = 0, real = 0, i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < list.length) { const tag = list[i++];
    try { const pr = await api(`/players/${enc(normTag(tag))}`); const isB = pr.expLevel <= 1 && (pr.trophies ?? 0) === 0; BOTC[tag] = isB ? 1 : 0; isB ? bots++ : real++; }
    catch (e) { if (/HTTP 404/.test(e.message)) { BOTC[tag] = 1; bots++; } }
  } }));
  const ent = Object.entries(BOTC); if (ent.length > 60000) BOTC = Object.fromEntries(ent.slice(-60000));
  await writeJSON(join(DATA, "bots", "cache.json"), BOTC);
  await writeJSON(join(DATA, "bots-real.json"), Object.keys(BOTC).filter(t => BOTC[t] === 0 && NAMED.has(t)));
  await writeJSON(join(DATA, "bots-known.json"), Object.keys(BOTC).filter(t => BOTC[t] === 1 && !NAMED.has(t)));
  return { checked: list.length, bots, real, pending: cand.size - list.length };
}


async function main() {
  BOTC = await readJSON(join(DATA, "bots", "cache.json"), {});
  await (await import("node:fs/promises")).rm(join(DATA, "debug"), { recursive: true, force: true }).catch(() => {});
  const cfg = { timezone: "Europe/Madrid", resetHour: 9, country: "ES", topPros: 15, pros: [], battleDays: 21, historyDays: 400, ...(await readJSON(join(ROOT, "config.json"), {})) };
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
    try { players.push(await updatePlayer(t, cfg)); console.log("✓", t); mark("api", true); }
    catch (e) {
      console.error("✗", t, e.message); mark("api", false, e.message);
      errors.push(`${t}: ${e.message}`);
      const prev = meta.players?.find(p => p.tag === "#" + normTag(t));
      if (prev) players.push(prev);
    }
  }
  for (const ct of [...new Set(players.map(p => p.club).filter(Boolean))]) {
    try { await updateClub(ct, cfg); console.log("✓ club", ct); } catch (e) { console.error("✗ club", ct, e.message); errors.push("club: " + e.message); }
  }
  try {
    const rot = await api("/events/rotation");
    const list = (Array.isArray(rot) ? rot : rot.items || []).map(r => ({ start: r.startTime, end: r.endTime, slot: r.slotId, ev: { id: r.event?.id, mode: r.event?.mode, map: r.event?.map } }));
    await writeJSON(join(DATA, "rotation.json"), list);
  } catch (e) { console.error("✗ rotación", e.message); errors.push("rotación: " + e.message); }
  try { const f = await updateFollowed(cfg); console.log("✓ historial guardado de visitantes", JSON.stringify(f)); if (typeof f === "object") { mark("follow", !f.fail || f.ok > 0, f.fail && !f.ok ? "fallan todas" : undefined); STATUS.follow.info = f; } }
  catch (e) { console.error("✗ seguidos", e.message); mark("follow", false, e.message); }
  try { await updateCatalogue(); } catch (e) { console.error("✗ catálogo", e.message); }
  try { await updateMaps(); console.log("✓ mapas"); } catch (e) { console.error("✗ mapas", e.message); }
  const pr = await updatePros(cfg).catch(e => { console.error("✗ pros", e.message); mark("pros", false, e.message); return "error"; });
  if (pr !== "error" && pr !== "skip") mark("pros", true);
  console.log("✓ pros", pr);
  if (pr !== "skip") {
    try { await updateInfo(); console.log("✓ fichas de brawlers y modos"); } catch (e) { console.error("✗ fichas", e.message); }
    for (const ct of [...new Set(players.map(p => p.club).filter(Boolean))]) {
      try { console.log("✓ miembros del club", ct, await updateClubMembers(ct, cfg)); } catch (e) { console.error("✗ miembros", ct, e.message); }
    }
    try { console.log("✓ catálogo de mapas", await updateMapsAll()); mark("brawlapi", true); } catch (e) { console.error("✗ catálogo de mapas", e.message); mark("brawlapi", false, e.message); }
    try { console.log("✓ parche", await latestPatch(cfg)); mark("patch", true); } catch (e) { console.error("✗ parche", e.message); mark("patch", false, e.message); }
    try { const w = await updateWiki(); console.log("✓ wiki", w); if (w !== "skip" || !STATUS.wiki?.ok) mark("wiki", true); } catch (e) { console.error("✗ wiki", e.message); mark("wiki", false, e.message); }
    try { console.log("✓ ranking por brawler", await updateBrawlerRanks()); } catch (e) { console.error("✗ ranking por brawler", e.message); }
    try { console.log("✓ bots verificados", JSON.stringify(await verifyBots(cfg))); } catch (e) { console.error("✗ bots", e.message); }
    try { const c = await crawl(cfg, SEEDS); console.log("✓ rastreo", JSON.stringify(c)); mark("crawl", true); STATUS.crawl.info = c; } catch (e) { console.error("✗ rastreo", e.message); mark("crawl", false, e.message); }
    try { console.log("✓ bots verificados (rastreo)", JSON.stringify(await verifyBots(cfg, CRAWL_NAMED))); } catch (e) { console.error("✗ bots", e.message); }
    try { console.log("✓ imágenes copiadas", await mirrorImages()); mark("cdn", true); } catch (e) { mark("cdn", false, e.message); }
    try { console.log("✓ estadísticas propias", await updateStats(cfg)); } catch (e) { console.error("✗ estadísticas", e.message); }
  }

  await writeStatus().catch(() => {});
  await writeJSON(join(DATA, "meta.json"), {
    updatedAt: new Date().toISOString(),
    timezone: cfg.timezone, resetHour: cfg.resetHour, country: cfg.country, api: cfg.api || null,
    players: players.map(p => ({ tag: p.tag?.startsWith("#") ? p.tag : "#" + p.tag, name: p.name, trophies: p.trophies, club: p.club || null })),
    error: errors.length ? errors.join(" · ") : null
  });
}

main().catch(e => { console.error(e); process.exitCode = 1; });
