// Copa a Copa · extras.js: directos, páginas de pro, wiki de mapas, versión nueva, estado de fuentes y ayuda
// Los archivos se cargan en orden (ver index.html) y comparten el ámbito global.
// ───────── traducciones extra (habilidades, textos de la wiki, mapas) ─────────
const esN = (wk, k) => (L() === "es" && wk?.es?.[k]) || trA(wk?.[k]);
const trA = s => (s && L() === "es" && (D.namesEs?.ab?.[s] || ES()?.ab?.[s])) || s || "";
const trX = s => (s && ES()?.tx?.[s]) || s || "";
const mapNm = n => (n && L() === "es" && (D.namesEs?.maps?.[n] || ES()?.maps?.[n])) || n || "";
const mapNm2 = n => { const e = mapNm(n); return e && e !== n ? `${esc(e)} <small class="muted">(${esc(n)})</small>` : esc(n || ""); };

// ───────── ampliar imagen ─────────
function zoomImg(src, alt) {
  let z = $("zoombox");
  if (!z) { z = document.createElement("div"); z.id = "zoombox"; z.setAttribute("role", "dialog"); z.setAttribute("aria-modal", "true"); document.body.appendChild(z); }
  z.innerHTML = `<button class="zclose" aria-label="${t("close")}">✕</button><img src="${esc(src)}" alt="${esc(alt || "")}">`;
  z.hidden = false; z.querySelector(".zclose").focus();
  // El botón atrás del móvil cierra la imagen en vez de salir de la página
  try { history.pushState({ zoom: 1 }, ""); } catch {}
}
function closeZoom() { const z = $("zoombox"); if (!z || z.hidden) return; z.hidden = true; if (history.state?.zoom) history.back(); }
window.addEventListener("popstate", () => { const z = $("zoombox"); if (z && !z.hidden) z.hidden = true; });
document.addEventListener("click", e => {
  const bg = e.target.closest("[data-brgo]");
  if (bg && bg.dataset.brgo) { e.preventDefault(); e.stopPropagation(); location.hash = "#brawler-" + bg.dataset.brgo; return; }
  const lvb = e.target.closest("[data-lvl]");
  if (lvb) { const box = lvb.closest("[data-statbox]"), l = +lvb.dataset.lvl; box.querySelectorAll("[data-lvl]").forEach(x => x.setAttribute("aria-pressed", x === lvb)); box.querySelectorAll("[data-base]").forEach(x => { x.textContent = fmt(Math.round(+x.dataset.base * (1 + 0.1 * (l - 1)))); }); box.querySelectorAll("[data-basew]").forEach(x => { x.style.width = Math.round((1 + 0.1 * (l - 1)) / 2 * 100) + "%"; }); return; }
  const zb = e.target.closest("[data-zoom]");
  if (zb) { e.preventDefault(); zoomImg(zb.dataset.zoom, zb.dataset.alt); return; }
  if (e.target.closest("#zoombox")) closeZoom();
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeZoom(); });

// ───────── directos (Twitch, vía decapi.me, sin clave) ─────────
const LIVE = {};
const streamList = () => { const seen = new Set(), out = []; for (const s of [...(window.CONTENT?.streams || []), ...(settings.streams || [])]) { const ch = String(s.ch || "").toLowerCase().replace(/^.*twitch\.tv\//, "").replace(/[^a-z0-9_]/g, ""); if (!ch || seen.has(ch)) continue; seen.add(ch); out.push({ ...s, ch }); } return out; };
async function checkLive(ch) {
  const c = LIVE[ch]; if (c && Date.now() - c.at < 180e3) return c;
  LIVE[ch] = { at: Date.now(), busy: true };
  try {
    const bad = x => !x || x.length > 140 || /SQLSTATE|exception|error|connection|deadlock|not found|no user|<\w/i.test(x);
    const clean2 = x => bad(x = String(x || "").trim()) ? "" : x;
    const up = await fetch("https://decapi.me/twitch/uptime/" + ch).then(r => r.text());
    if (bad(up) && !/offline/i.test(up)) throw new Error("decapi");
    const live = !/offline/i.test(up);
    let title = "", game = "";
    if (live) { [title, game] = (await Promise.all([fetch("https://decapi.me/twitch/title/" + ch).then(r => r.text()).catch(() => ""), fetch("https://decapi.me/twitch/game/" + ch).then(r => r.text()).catch(() => "")])).map(clean2); }
    LIVE[ch] = { at: Date.now(), live, up: live ? up : "", title, game };
  } catch { LIVE[ch] = { at: Date.now(), live: false, err: true }; }
  const r = route(); if (r === "pros" || r === "pro") render();
  return LIVE[ch];
}
const streamOf = tag => streamList().find(s => s.tag && s.tag === tag);
function streamsBox() {
  const list = streamList();
  list.forEach(s => { if (!LIVE[s.ch] || Date.now() - LIVE[s.ch].at > 180e3) checkLive(s.ch); });
  const live = list.filter(s => LIVE[s.ch]?.live), off = list.filter(s => !LIVE[s.ch]?.live);
  const row = s => { const l = LIVE[s.ch]; return `<li class="${l?.live ? "live" : ""}"><a href="https://www.twitch.tv/${esc(s.ch)}" target="_blank" rel="noopener"><span class="dot ${l?.live ? "on" : ""}"></span><b>${esc(s.name || s.ch)}</b>${s.lang ? ` <span class="tag">${esc(s.lang.toUpperCase())}</span>` : ""}</a>
    <small class="muted">${l?.busy ? t("checking") : l?.err ? t("liveUnknown") : l?.live ? `${t("liveNow")}${l.game ? " · " + esc(l.game) : ""}${l.title ? " · " + esc(l.title) : ""}` : t("offline")}</small>
    ${(settings.streams || []).some(x => x.ch === s.ch) ? `<button class="mini" data-sdel="${esc(s.ch)}" aria-label="${t("remove")}">✕</button>` : ""}</li>`; };
  return `<div class="box" style="margin-bottom:20px"><div class="row"><h3 style="margin:0" class="ihead">${ui("live", 22)} ${t("streamsTitle")}</h3><a class="small" href="https://www.twitch.tv/directory/category/brawl-stars" target="_blank" rel="noopener">${t("allStreams")} ↗</a></div>
    ${live.length ? `<ul class="strl">${live.map(row).join("")}</ul>` : `<p class="muted">${t("noLive")}</p>`}
    <details class="mt"><summary>${t("followedChannels", { n: off.length })}</summary><ul class="strl">${off.map(row).join("")}</ul></details>
    <form class="addrow" id="addstream"><input id="streamch" placeholder="${esc(t("addChannel"))}" aria-label="${esc(t("addChannel"))}" autocomplete="off"><button class="pri">${t("add")}</button></form>
    <p class="muted small">${t("streamsNote")}</p></div>`;
}

// ───────── club de cualquier jugador (#clubof-TAG) ─────────
let selClubOf = null;
async function resolveClubOf(tag) {
  try {
    const pros = await getJSON("data/pros/" + tag + ".json").catch(() => null);
    let ct = pros?.profile?.clubTag || pros?.clubTag;
    if (!ct && API()) { const p = await apiGet("players/" + tag); ct = p.club?.tag; }
    if (ct) { location.replace("#club-" + ct.replace("#", "")); return; }
    D["clubof:" + tag] = "none";
  } catch { D["clubof:" + tag] = "none"; }
  render();
}
const clubOfLink = (p, inner) => p.clubTag ? `<a class="blink" href="#club-${esc(p.clubTag.replace("#", ""))}">${inner}</a>` : p.club ? `<a class="blink" href="#clubof-${esc(String(p.tag).replace("#", ""))}">${inner}</a>` : inner;

// ───────── vista: página de un pro (#pro-TAG) ─────────
let selPro = null;
let selGuide = null;
let selGame = null;
function vPro() {
  const id = selPro, tag = "#" + id;
  const f = got("pro:" + id, null, null, async () => { try { return await getJSON("data/pros/" + id + ".json"); } catch { if (!API()) return null; const L2 = await fetchLive(id); return { tag, name: L2.P.name, trophies: L2.P.trophies, club: L2.P.club?.name || null, clubTag: L2.P.club?.tag || null, battles: L2.battles, profile: { icon: L2.P.icon, top: [...(L2.P.brawlers || [])].sort((a, b) => b.trophies - a.trophies).slice(0, 12).map(b => ({ id: b.id, name: b.name, trophies: b.trophies, power: b.power })) }, live: true }; } });
  if (f === undefined) return `<a class="back" href="#pros">← ${t("tabs.pros")}</a>` + loadingBox();
  if (!f) return `<a class="back" href="#pros">← ${t("tabs.pros")}</a><div class="empty">${t("proNotFound")}</div>`;
  const bs = (f.battles || []).filter(b => b.br);
  const brs = [...group(bs, b => b.br.name)].map(([n, a]) => ({ n, id: a[0].br.id, a, wr: winPct(a), tr: a[0].br.tr })).sort((x, y) => y.a.length - x.a.length);
  const modes = [...group(bs, modeOf)].map(([m, a]) => ({ m, a, wr: winPct(a) })).sort((x, y) => y.a.length - x.a.length);
  const st = streamOf(tag), lv = st ? (LIVE[st.ch] || (checkLive(st.ch), null)) : null;
  const top = f.profile?.top || [];
  const clubTag = f.profile?.clubTag || f.clubTag;
  return `<a class="back" href="#pros">← ${t("tabs.pros")}</a>
  <div class="bhead">${pIcon(f.profile?.icon ?? (D.rkG || []).find(p => p.tag === tag)?.icon, 96)}<div>
    <h2>${esc(clean(f.name))}</h2>
    <div class="chips">${f.rank ? `<span class="tag hot">#${f.rank} ${t("global")}</span>` : ""}<span class="tag">${fmt(f.trophies)} ${t("trophies")}</span>${f.club ? `<span class="tag">${clubOfLink({ tag, club: f.club, clubTag }, esc(clean(f.club)))}</span>` : ""}${f.profile?.ranked ? `<span class="tag">${esc(league(f.profile.ranked))}</span>` : ""}${lv?.live ? `<a class="tag livetag" href="https://www.twitch.tv/${esc(st.ch)}" target="_blank" rel="noopener">● ${t("liveNow")}</a>` : ""}</div>
    <div class="row" style="justify-content:flex-start;margin-top:10px">${favBtn(tag, f.name, true)}<a class="btn" href="${esc(profileUrl(tag))}" target="_blank" rel="noopener">${t("fullProfile")} ↗</a>${st ? `<a class="btn" href="https://www.twitch.tv/${esc(st.ch)}" target="_blank" rel="noopener">Twitch: ${esc(st.ch)} ↗</a>` : ""}</div>
  </div></div>
  <div class="cols">
    <div class="box"><h3>${t("proPlays", { n: bs.length })}</h3>
      ${brs.length ? brs.slice(0, 10).map(x => hbar(pretty(x.n), x.wr, x.wr + " %", x.a.length, brLink({ id: x.id }, brImg({ id: x.id, name: x.n }, 24)))).join("") : `<p class="muted">${t("noProBattles")}</p>`}
      ${modes.length ? `<h3 style="margin-top:16px">${t("byMode")}</h3>` + modes.slice(0, 6).map(x => hbar(modeName(x.m), x.wr, x.wr + " %", x.a.length, modeIcon(x.m, 20))).join("") : ""}
    </div>
    <div class="box"><h3>${t("proTopBrawlers")}</h3>
      ${top.length ? `<div class="chips">${top.map(b => brLink(b, `<span class="bchip">${brImg(b, 34)}<span><b>${esc(pretty(b.name))}</b><small>${fmt(b.trophies)} · P${prest(b.trophies)}</small></span></span>`)).join("")}</div>` : `<p class="muted">${t("proTopSoon")}</p>`}
      <h3 style="margin-top:16px">${t("lastGames")}</h3>
      ${bs.length ? `<ul class="ev">${bs.slice(0, 8).map(b => `<li><div class="li-i">${brLink(b.br, brImg(b.br, 30))}<div><b>${brLink(b.br, esc(pretty(b.br.name)))} · ${esc(modeName(modeOf(b)))}</b><small>${whenTxt(parseBT(b.t))}${b.ev?.map ? ` · ${b.ev.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(mapNm(b.ev.map))}</a>` : esc(mapNm(b.ev.map))}` : ""}</small></div></div><span class="pill ${isWin(b) ? "si" : "no"}">${b.tc != null ? sign(b.tc) : isWin(b) ? t("win") : t("loss")}</span></li>`).join("")}</ul>` : `<p class="muted">—</p>`}
    </div>
  </div>
  <div class="box" style="margin-top:20px"><h3>${t("linkStream")}</h3>
    <form class="addrow" id="linkstream" data-tag="${esc(tag)}" data-name="${esc(clean(f.name))}"><input id="linkch" placeholder="${esc(t("twitchUser"))}" value="${esc(st?.ch || "")}" aria-label="${esc(t("twitchUser"))}" autocomplete="off"><button class="pri">${t("save")}</button></form>
    <p class="muted small">${t("linkStreamNote")}</p></div>`;
}

// ───────── vista: todos los mapas (wiki) ─────────
function vMapasAll() {
  const all = got("mapsAll", "data/maps-all.json", { list: [] }), hist2 = got("rotHist", "data/rotation-history.json", {});
  if (all === undefined || hist2 === undefined) return `<h2>${t("allMapsT")}</h2>` + loadingBox();
  const q = (settings.mapQ || "").toLowerCase(), fm = settings.mapMode || "", act = settings.mapAct !== false;
  const modes = [...new Set(all.list.map(m => m.mode).filter(Boolean))].sort();
  const seenById = Object.fromEntries(Object.entries(hist2).map(([k, v]) => [k, v]));
  let list = all.list.filter(m => (!act || !m.off) && (!fm || m.mode === fm) && (!q || m.name.toLowerCase().includes(q) || mapNm(m.name).toLowerCase().includes(q)));
  list.sort((a, b) => (seenById[b.id]?.last || b.last || "").localeCompare(seenById[a.id]?.last || a.last || "") || a.name.localeCompare(b.name));
  const n = settings.mapAllN || 48;
  const nowIds = new Set(rotation.map(r => String(r.ev.id)));
  return `<h2>${t("allMapsT")}</h2><p class="sub">${t("allMapsIntro", { n: fmt(all.list.length), a: fmt(all.list.filter(m => !m.off).length) })}</p>
  <div class="tools"><input type="search" id="mapq" placeholder="${esc(t("searchMap"))}" value="${esc(settings.mapQ || "")}">
    <select id="mapMode" aria-label="${t("modeL")}"><option value="">${t("allModes")}</option>${modes.map(m => `<option value="${esc(m)}" ${m === fm ? "selected" : ""}>${esc(modeNameEn(m))}</option>`).join("")}</select>
    <button class="chip" id="mapAct" aria-pressed="${act}">${t("onlyActive")}</button></div>
  <p class="muted small">${t("nMaps", { n: list.length })}</p>
  <div class="mapg">${list.slice(0, n).map(m => `<a class="mapc" href="#map-${m.id}" style="--mc:${esc(m.color || "#ffc21a")}"><div class="mapc-img">${mapImg(m.id)}</div>
    <div class="mapc-b"><div class="bn">${m.gm ? img(`game-modes/regular/${m.gm}.png`, 28, "mi") : ""}<div><b>${esc(mapNm(m.name))}</b><small class="muted">${esc(modeNameEn(m.mode))}${m.env ? " · " + esc(envName(m.env)) : ""}</small></div></div>
    <small class="muted">${nowIds.has(String(m.id)) ? `<span class="pill si">${t("inRotation")}</span>` : m.off ? t("mapOff") : (seenById[m.id]?.last || m.last) ? t("lastSeen", { d: fmtDate(seenById[m.id]?.last || m.last) }) : ""}</small></div></a>`).join("")}</div>
  <div class="morebar">${list.length > n ? `<button data-mapalln="${n + 48}">${t("seeMore", { n: Math.min(48, list.length - n) })}</button>` : ""}</div>
  <p class="muted small">${t("mapsSrc")}</p>`;
}
const fmtDate = d => { try { return new Date(d + "T12:00").toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" }); } catch { return d; } };
const MODE_EN2KEY = { "Gem Grab": "gemGrab", "Brawl Ball": "brawlBall", "Heist": "heist", "Bounty": "bounty", "Hot Zone": "hotZone", "Knockout": "knockout", "Solo Showdown": "soloShowdown", "Duo Showdown": "duoShowdown", "Trio Showdown": "trioShowdown", "Duels": "duels", "Wipeout": "wipeout", "Basket Brawl": "basketBrawl", "Volley Brawl": "volleyBrawl", "Brawl Hockey": "airHockey", "Wipeout 5v5": "deathmatch5v5", "Brawl Arena": "brawlArena", "Big Game": "bigGame", "Robo Rumble": "roboRumble", "Boss Fight": "bossFight", "Siege": "siege", "Payload": "payload", "Present Plunder": "presentPlunder", "Brawl Ball 5v5": "brawlBall5V5", "Knockout 5v5": "knockout5V5", "Gem Grab 5v5": "gemGrab5V5" };
const modeNameEn = en => MODE_EN2KEY[en] && t("modes")[MODE_EN2KEY[en]] ? t("modes")[MODE_EN2KEY[en]] : en || "";


// ───────── aviso de versión nueva ─────────
const MY_V = (document.querySelector('script[src*="main.js"]')?.src.match(/v=([^&]+)/) || [])[1] || "";
let newVer = false;
async function checkVersion() {
  if (!MY_V || MY_V.includes("__V__") || newVer) return;
  try {
    const html = await fetch(location.pathname + "?nv=" + Date.now(), { cache: "no-store" }).then(r => r.text());
    const v = (html.match(/app\.js\?v=([^"&]+)/) || [])[1];
    if (v && v !== MY_V && !v.includes("__V__")) {
      newVer = true;
      const bar = document.createElement("div"); bar.id = "newver"; bar.setAttribute("role", "status");
      bar.innerHTML = `<span>${t("newVersion")}</span><button class="hot" id="reloadNow">${t("updateNow")}</button>`;
      document.body.appendChild(bar);
    }
  } catch {}
}
document.addEventListener("click", e => { if (e.target.closest("#reloadNow")) location.reload(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkVersion(); });
setInterval(checkVersion, 5 * 60e3);
setTimeout(checkVersion, 20e3);


// cabecera compacta al bajar (móvil)
// Cabecera fija: el hueco que deja arriba se mide con la cabecera grande, así que al compactarla nada se mueve
// (antes, al encogerse, el contenido subía, la página volvía a cruzar el límite y la cabecera daba saltos).
{
  const top = document.querySelector(".top"); let mini = false;
  const setH = () => { if (top && !mini) document.documentElement.style.setProperty("--toph", top.offsetHeight + "px"); };
  if (top && "ResizeObserver" in window) new ResizeObserver(setH).observe(top); setH();
  const onSc = () => { const y = window.scrollY, m = mini ? y > 24 : y > 96; if (m !== mini) { if (m) setH(); mini = m; top?.classList.toggle("mini", m); } };
  window.addEventListener("scroll", onSc, { passive: true });
}


// ───────── estado de las fuentes ─────────
const SRC = { api: "API oficial de Brawl Stars (vía RoyaleAPI)", pros: "Rankings y partidas de pros", crawl: "Rastreo de partidas (comunidad)", brawlapi: "BrawlAPI (mapas y modos)", wiki: "Brawl Stars Wiki (estadísticas y textos)", cdn: "Imágenes (Brawlify, con copia local)", patch: "Parche (Brawl Stars Wiki)", follow: "Historial guardado de jugadores" };
const SRC_EN = { api: "Official Brawl Stars API (via RoyaleAPI)", pros: "Pro rankings and matches", crawl: "Match crawl (community)", brawlapi: "BrawlAPI (maps and modes)", wiki: "Brawl Stars Wiki (stats and texts)", cdn: "Images (Brawlify, with local copy)", patch: "Patch notes (Brawl Stars Wiki)", follow: "Saved player history" };
function statusBox() {
  const st = got("status", "data/status.json", {});
  if (st === undefined) return "";
  const ago = d => { const m = Math.round((Date.now() - new Date(d)) / 60000); return m < 60 ? t("agoM", { n: m }) : m < 2880 ? t("agoH", { n: Math.round(m / 60) }) : t("daysAgo", { n: Math.round(m / 1440) }); };
  const rows = Object.keys(SRC).filter(k => st[k]).map(k => { const x = st[k], bad = x.err && (!x.ok || new Date(x.errAt) > new Date(x.ok)), old = x.ok && Date.now() - new Date(x.ok) > (k === "wiki" || k === "brawlapi" ? 3 : 0.5) * 864e5; return `<li><span class="dot ${bad ? "bad" : old ? "warn" : "on2"}"></span><b>${(L() === "es" ? SRC : SRC_EN)[k]}</b><small class="muted">${x.ok ? t("lastOk", { a: ago(x.ok) }) : ""}${bad ? " · " + t("lastErr", { a: ago(x.errAt) }) : ""}${k === "crawl" && x.info ? " · " + t("crawlInfo", { p: fmt(x.info.pool), m: fmt(x.info.matches) }) : ""}</small></li>`; }).join("");
  return rows ? `<div class="box"><h3>${t("srcStatus")}</h3><ul class="srcl">${rows}</ul><p class="muted small">${t("srcStatusNote")}</p></div>` : "";
}

// ───────── cómo funciona (aviso discreto) ─────────
function howTo() {
  const box = $("sharebox"); box.hidden = false;
  box.innerHTML = `<div class="sharein howto"><h3>${t("howT")}</h3><ol class="steps">${[1, 2, 3, 4].map(i => `<li><b>${t("how" + i + "t")}</b><span>${t("how" + i)}</span></li>`).join("")}</ol><div class="row" style="justify-content:flex-end"><button id="closeShare" class="pri">${t("gotIt")}</button></div></div>`;
  if (!settings.howSeen) { settings.howSeen = true; saveSettings(); render(); }
}
