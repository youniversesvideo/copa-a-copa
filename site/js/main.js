// Copa a Copa · main.js: navegación, acciones, datos en directo y arranque
// Los archivos se cargan en orden (ver index.html) y comparten el ámbito global.
// ───────── subpestañas ─────────
const GROUPS = { mapas: ["mapas", "mapasall"], mapasall: ["mapas", "mapasall"], perfil: ["perfil", "historial"], historial: ["perfil", "historial"], brawlers: ["brawlers", "coleccion"], coleccion: ["brawlers", "coleccion"], meta: ["meta", "guias"], guias: ["meta", "guias"] };
const subnav = v => GROUPS[v] ? `<nav class="subnav">${GROUPS[v].map(k => `<a href="#${k}" aria-current="${k === v ? "page" : "false"}">${t("sub." + k)}</a>`).join("")}</nav>` : "";

// ───────── render y navegación ─────────
const VIEWS = { hoy: vHoy, perfil: vPerfil, metas: vMetas, brawlers: vBrawlers, analisis: vAnalisis, club: vClub, coleccion: vColeccion, pros: vPros, meta: vMeta, guias: vGuias, historial: vHistorial2, ajustes: vAjustes, mapas: vMapas, brawler: vBrawler, map: vMap, legal: vLegal, pro: vPro, mapasall: vMapasAll };
const TABS = ["hoy", "perfil", "metas", "brawlers", "analisis", "meta", "mapas", "club", "pros"];
const PARENT = { historial: "perfil", coleccion: "brawlers", guias: "meta", brawler: "brawlers", map: "mapas", mapasall: "mapas", pro: "pros" };
const BNAV = ["hoy", "metas", "brawlers", "analisis"];
function route() { const v = (location.hash || "#hoy").slice(1); const m = v.match(/^brawler-(\d+)$/); if (m) { selBr = m[1]; return "brawler"; } const mp = v.match(/^map-(\d+)$/); if (mp) { selMap = mp[1]; return "map"; } const cm = v.match(/^club-([0-9A-Z]+)$/i); if (cm) { selClub = cm[1].toUpperCase(); selClubOf = null; return "club"; } const co = v.match(/^clubof-([0-9A-Z]+)$/i); if (co) { selClubOf = co[1].toUpperCase(); selClub = null; return "club"; } const pm = v.match(/^pro-([0-9A-Z]+)$/i); if (pm) { selPro = pm[1].toUpperCase(); return "pro"; } if (v === "club") { selClub = null; selClubOf = null; } return VIEWS[v] ? v : "hoy"; }
function paintChrome() {
  document.documentElement.lang = L();
  $("brandName").textContent = t("appName"); document.title = t("appName");
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === L()));
  const rt = route(), rtab = PARENT[rt] || rt;
  $("tabs").innerHTML = TABS.map(k => `<a href="#${k}" aria-current="${rtab === k ? "page" : "false"}">${t("tabs." + k)}</a>`).join("");
  const NI = { hoy: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', metas: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', brawlers: '<circle cx="9" cy="9" r="3.2"/><circle cx="16.5" cy="10" r="2.6"/><path d="M3.5 19c.8-3.3 3-5 5.5-5s4.7 1.7 5.5 5M14 15c2.6-.4 5.4.9 6.5 4"/>', analisis: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', mas: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>' };
  const ico = k => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${NI[k]}</svg>`;
  const inMore = !BNAV.includes(rtab);
  $("bnav").innerHTML = BNAV.map(k => `<a href="#${k}" aria-current="${rtab === k ? "page" : "false"}">${ico(k)}<span>${t("tabs." + k)}</span></a>`).join("") + `<button id="moreBtn" aria-expanded="${!$("moreSheet").hidden}" aria-current="${inMore}">${ico("mas")}<span>${t("more")}</span></button>`;
  $("moreSheet").innerHTML = `<div class="msin">${TABS.filter(k => !BNAV.includes(k)).map(k => `<a href="#${k}" aria-current="${rtab === k ? "page" : "false"}">${t("tabs." + k)}</a>`).join("")}</div>`;
  $("foot2").textContent = t("foot");
  $("footEs").hidden = L() !== "es"; $("footEn").classList.toggle("orig", L() === "es");
  if (L() === "es") $("footEs").innerHTML = 'Este contenido no está afiliado, respaldado, patrocinado ni aprobado específicamente por Supercell, y Supercell no se hace responsable de él. Para más información, consulta la Política de contenido de fans de Supercell: <a href="https://www.supercell.com/fan-content-policy" target="_blank" rel="noopener">www.supercell.com/fan-content-policy</a>.';
  $("player").setAttribute("aria-label", t("player"));
  if (meta?.error) { $("alert").hidden = false; $("alert").textContent = t("warn") + meta.error; }
  else if (meta?.demo) { $("alert").hidden = false; $("alert").textContent = t("demo"); }
  if (!refreshing) { if (liveBusy) $("upd").textContent = t("checking"); else if (liveAt) $("upd").textContent = "● " + t("live"); else if (meta?.updatedAt) { const m = Math.round((Date.now() - new Date(meta.updatedAt)) / 60000); $("upd").textContent = m < 1 ? t("updNow") : m < 60 ? t("updMin", { n: m }) : t("updH", { n: Math.round(m / 60) }); } }
  $("refresh").title = ($("upd").textContent ? $("upd").textContent + " · " : "") + (L() === "es" ? "Actualizar" : "Refresh");
  $("setBtn").setAttribute("aria-current", rt === "ajustes"); $("setBtn").title = t("settings"); $("setBtn").setAttribute("aria-label", t("settings"));
  $("installBtn").hidden = isStandalone(); $("installBtn").querySelector("span").textContent = t("install2");
  $("legalLink").textContent = t("legalLink");
  const vb = $("viewing");
  if (viewTag) { vb.hidden = false; vb.innerHTML = `<span>${t("viewing", { n: esc(P ? clean(P.name) : viewTag) })}</span><span class="vbtn">${favBtn(viewTag, P ? P.name : viewTag, true)}<button id="useMe" class="hot">${t("useAsMine")}</button><button id="backMe">${t("backToMine")}</button></span>`; } else vb.hidden = true;
  $("who").textContent = P ? clean(P.name) : cur() ? t("loading") : t("noData");
  $("who").dataset.demo = P && !viewTag && !settings.ownTag && !settings.welcomed ? t("demoTag") : "";
  $("whoRest").innerHTML = P ? ` · ${fmt(P.trophies)} ${t("trophies")}${P.club ? " · " + clubLink(P.club, esc(clean(P.club.name))) : ""}` : "";
  $("player").hidden = !!viewTag || (meta?.players || []).length < 2;
}
// Al cambiar de pestaña se fuerza un repintado completo del contenido (evita restos de la página anterior en algunos Android)
let lastView = null;
const repaint = () => { const m = document.querySelector("main"); if (!m) return; m.style.opacity = ".999"; requestAnimationFrame(() => requestAnimationFrame(() => { m.style.opacity = ""; })); };
function render() {
  const v = route();
  if (v !== lastView) { lastView = v; repaint(); }
  paintChrome();
  for (const k in VIEWS) { const el = $("v-" + k); el.hidden = k !== v; if (k !== v) el.innerHTML = ""; }
  if (!P) {
    const msg = liveErr === "notfound" ? t("tagNotFound") : liveErr === "noapi" ? t("needApi") : liveErr === "neterr" ? t("liveFail") : liveBusy ? t("loading") : meta?.error ? esc(meta.error) : !cur() ? t("enterTagFirst") : t("empty");
    $("v-" + v).innerHTML = (v === "ajustes" ? VIEWS.ajustes() : "") + `<div class="empty">${msg}</div>` + (!viewTag && !cur() ? findBox() : "");
    return;
  }
  $("v-" + v).innerHTML = subnav(v) + VIEWS[v]();
  chartObs.disconnect();
  document.querySelectorAll(".fig[data-chart]").forEach(f => chartObs.observe(f));
}
window.addEventListener("hashchange", () => { $("moreSheet").hidden = true; render(); window.scrollTo(0, 0); });

// ───────── acciones ─────────
document.addEventListener("click", e => {
  if (e.target.closest("#who")) { e.preventDefault(); $("findbar").hidden = true; if (location.hash !== "#perfil") location.hash = "#perfil"; else window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const home = e.target.closest("#home, #brandName");
  if (home) { e.preventDefault(); $("findbar").hidden = true; if (location.hash !== "#hoy") location.hash = "#hoy"; else window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.lang) { settings.lang = d.lang; saveSettings(); render(); loadEs().then(render); return; }
  if (d.per) { settings.period = d.per === "all" ? "all" : +d.per; saveSettings(); render(); return; }
  if (d.f) { filter = d.f; render(); return; }
  if (d.fol) { const f = new Set(favs()); const on = f.has(d.fol); on ? f.delete(d.fol) : f.add(d.fol); settings.follow = [...f]; settings.favNames = { ...(settings.favNames || {}), [d.fol]: d.fname || favName(d.fol) }; saveSettings(); toast((on ? "☆ " : "★ ") + t(on ? "favRemoved" : "favAdded", { n: d.fname || favName(d.fol) }), on ? "" : "ok"); render(); return; }
  if (d.scope) { settings.rkScope = d.scope; saveSettings(); render(); return; }
  if (d.cdel) { const c = [...(my.coll || DEFAULT_COLL)]; c.splice(+d.cdel, 1); my.coll = c; saveMy(); render(); return; }
  if (b.id === "collAll") { settings.collAll = !settings.collAll; saveSettings(); render(); return; }
  if (b.id === "refresh") { refresh(); return; }
  if (b.id === "lastMore") { lastN += 10; render(); return; }
  if (d.patchn) { settings.patchN = +d.patchn; saveSettings(); render(); return; }
  if (b.id === "noBots") { settings.noBots = !settings.noBots; saveSettings(); render(); return; }
  if (d.gtoggle) { const g = window.CONTENT?.guides?.[L()] || []; const o = new Set(Array.isArray(settings.guidesOpen) ? settings.guidesOpen : [settings.guide || g[0]?.id]); o.has(d.gtoggle) ? o.delete(d.gtoggle) : o.add(d.gtoggle); settings.guidesOpen = [...o]; saveSettings(); const y = b.getBoundingClientRect().top;
    // Solo se redibuja la guía pulsada, no toda la página (menos trabajo para el móvil)
    const sec = b.closest("section.guide"), x = g.find(z => z.id === d.gtoggle);
    if (sec && x) sec.outerHTML = guideSec(x, o.has(d.gtoggle)); else render();
    const nb = document.querySelector(`[data-gtoggle="${CSS.escape(d.gtoggle)}"]`); if (nb) { window.scrollBy(0, nb.getBoundingClientRect().top - y); nb.focus({ preventScroll: true }); } return; }
  if (b.id === "howBtn" || b.id === "howBtn2") { howTo(); return; }
  if (d.ptype) { setPtype(d.ptype); return; }
  if (d.tsrc) { settings.tierSrc = d.tsrc; saveSettings(); render(); return; }
  if (d.evn) { settings.evN = +d.evn; saveSettings(); render(); return; }
  if (d.sdel) { settings.streams = (settings.streams || []).filter(x => x.ch !== d.sdel); saveSettings(); render(); return; }
  if (d.mapalln) { settings.mapAllN = +d.mapalln; saveSettings(); render(); return; }
  if (b.id === "mapAct") { settings.mapAct = settings.mapAct === false; settings.mapAllN = 48; saveSettings(); render(); return; }
  if (d.pron) { settings.proN = +d.pron; saveSettings(); render(); return; }
  if (d.csort) { const cs = settings.collSort || { k: "miss", d: -1 }; settings.collSort = cs.k === d.csort ? { k: cs.k, d: -cs.d } : { k: d.csort, d: d.csort === "name" ? 1 : -1 }; saveSettings(); render(); return; }
  if (d.msrc) { settings.mapSrc = d.msrc; saveSettings(); render(); return; }
  if (d.mapn) { settings.mapN = +d.mapn; saveSettings(); render(); return; }
  if (b.id === "cmpClear") { settings.cmpF = {}; saveSettings(); render(); return; }
  if (b.id === "lastLess") { lastN = 8; render(); return; }
  if (d.cscope) { settings.clubScope = d.cscope; saveSettings(); render(); return; }
  if (d.ctopn) { settings.clubTopN = +d.ctopn; saveSettings(); render(); return; }
  if (b.id === "installBtn") { doInstall(); return; }
  if (b.id === "moreBtn") { const m = $("moreSheet"); m.hidden = !m.hidden; b.setAttribute("aria-expanded", !m.hidden); return; }
  if (b.id === "shareCard") { b.disabled = true; shareCard().finally(() => b.disabled = false); return; }
  if (b.id === "closeShare") { $("sharebox").hidden = true; return; }
  if (b.id === "doShare") { navigator.share({ files: [shareCard.file], title: t("appName") }).catch(() => {}); return; }
  if (b.id === "copyTag") { try { navigator.clipboard.writeText(P.tag).then(() => toast("✓ " + t("copied"), "ok"), () => toast(P.tag)); } catch { toast(P.tag); } return; }
  if (b.id === "shareProf") { const u = location.origin + profileUrl(P.tag); try { navigator.clipboard.writeText(u).then(() => toast("✓ " + t("linkCopied"), "ok"), () => toast(u)); } catch { toast(u); } return; }
  if (d.view) { viewPlayer(d.view); return; }
  if (b.id === "backMe") { viewTag = null; P = null; history.replaceState(null, "", location.pathname + location.hash); loadPlayer(); return; }
  if (b.id === "useMe") { history.replaceState(null, "", location.pathname + location.hash); settings.player = viewTag; settings.ownTag = !isTracked(viewTag); viewTag = null; settings.welcomed = true; saveSettings(); toast("✓ " + t("nowMine"), "ok"); loadPlayer(); return; }
  if (b.id === "followOn" || b.id === "followOff") {
    const on = b.id === "followOn"; b.disabled = true;
    followReq(on ? "POST" : "DELETE").then(() => { settings.follow = on ? cur() : null; settings.followNo = false; saveSettings(); toast("✓ " + t(on ? "followDone" : "followRemoved"), "ok"); render(); }, () => { b.disabled = false; toast(t("followErr"), "bad"); });
    return;
  }
  if (b.id === "followLater") { settings.followNo = true; saveSettings(); render(); return; }
  if (b.id === "welcomeX") { settings.welcomed = true; saveSettings(); render(); return; }
  if (b.id === "findBtn") { const f = $("findbar"); f.hidden = !f.hidden; if (!f.hidden) $("findTag2").focus(); return; }
  if (d.q) { const id = String(d.q); my.queue = my.queue.includes(id) ? my.queue.filter(x => x !== id) : [...my.queue, id]; saveMy(); render(); return; }
  if (d.up) { const i = my.queue.indexOf(String(d.up)); if (i > 0) { [my.queue[i - 1], my.queue[i]] = [my.queue[i], my.queue[i - 1]]; saveMy(); render(); } return; }
  if (d.delchk) { my.checklist = my.checklist.filter(c => c.id !== d.delchk); saveMy(); render(); return; }
  if (b.id === "bulkb") { const v = Math.round(+$("bulkv").value); if (v > 0) { bulkV = v; let n = 0; for (const x of brawlers()) if (x.trophies < v) { my.goals[x.id] = v; n++; } bulkMsg = n ? t("bulkDone", { n, v: fmt(v) }) : t("bulkNone", { v: fmt(v) }); saveMy(); render(); } return; }
  if (b.id === "more") { closeN += 6; render(); return; }
  if (b.id === "less") { closeN = 6; render(); return; }
  if (b.id === "bulkc") { my.goals = {}; bulkMsg = t("goalsCleared"); saveMy(); render(); return; }
  if (b.id === "cpy") { const ok = () => $("amsg").textContent = t("copied"), ko = () => $("amsg").textContent = t("copyFail"); try { navigator.clipboard.writeText($("bk").value).then(ok, ko); } catch { ko(); } return; }
  if (b.id === "imp") { try { const v = JSON.parse($("bk").value); if (typeof v !== "object" || !v) throw 0; my = { ...my, ...v }; saveMy(); render(); $("amsg").textContent = t("imported"); } catch { $("amsg").textContent = t("badBackup"); } return; }
  if (b.id === "rstchk") { my.checklist = DEFAULT_CHECK; saveMy(); $("amsg").textContent = t("tasksRestored"); return; }
});
document.addEventListener("change", e => {
  if (e.target.id === "mapMode") { settings.mapMode = e.target.value; settings.mapAllN = 48; saveSettings(); render(); return; }
  const el = e.target, d = el.dataset;
  if (d.chk) { const k = dayKey(), set = new Set(my.done[k] || []); el.checked ? set.add(d.chk) : set.delete(d.chk); my.done = { [k]: [...set] }; saveMy(); render(); }
  else if (d.g) { const v = Math.round(+el.value); if (v > 0) my.goals[d.g] = v; else delete my.goals[d.g]; saveMy(); render(); }
  else if (el.id === "sort") { sortBy = el.value; render(); }
  else if (el.id === "histBr") { settings.histBr = el.value; saveSettings(); render(); }
  else if (el.id === "imgset") { settings.images = el.checked; saveSettings(); render(); }
  else if (el.id === "rh") { settings.resetHour = +el.value; saveSettings(); }
  else if (el.id === "avgset") { const v = +el.value; settings.avg = v > 0 ? v : null; saveSettings(); }
  else if (el.id === "player") { settings.player = el.value; settings.ownTag = false; viewTag = null; saveSettings(); loadPlayer(); }
  else if (el.id === "cmpSel") { cmpTag = el.value; render(); }
  else if (el.id === "cmpBr" || el.id === "cmpMode" || el.id === "cmpMap") { const f = { ...(settings.cmpF || {}) }; f[{ cmpBr: "br", cmpMode: "mode", cmpMap: "map" }[el.id]] = el.value || null; if (el.id === "cmpMode") f.map = null; settings.cmpF = f; saveSettings(); render(); }
  else if (el.id === "clubSort") { settings.clubSort = el.value; saveSettings(); render(); }
  else if (el.id === "proMode") { settings.proMode = el.value; saveSettings(); render(); }
  else if (d.ch != null || d.ct != null) { const c = (my.coll || DEFAULT_COLL).map(x => ({ ...x })), i = +(d.ch ?? d.ct), v = Math.max(0, Math.round(+el.value || 0)); if (d.ch != null) c[i].have = v; else c[i].total = v; my.coll = c; saveMy(); render(); }
});
document.addEventListener("toggle", e => { const g = e.target.closest?.("details[data-guide]"); if (g && g.open) { settings.guide = g.dataset.guide; saveSettings(); } }, true);
document.addEventListener("input", e => { if (e.target.id === "mapq") { settings.mapQ = e.target.value; settings.mapAllN = 48; const pos = e.target.selectionStart; render(); const q = $("mapq"); q.focus(); q.setSelectionRange(pos, pos); return; } if (e.target.id === "proq") { settings.proQ = e.target.value; const pos = e.target.selectionStart; render(); const q = $("proq"); q.focus(); q.setSelectionRange(pos, pos); return; } if (e.target.id === "q") { search = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; render(); const q = $("q"); q.focus(); q.setSelectionRange(pos, pos); } });
document.addEventListener("submit", e => {
  if (e.target.id === "myProfForm" || (e.target.id === "findForm" && e.target.dataset.welcome)) {
    e.preventDefault();
    const inp = e.target.querySelector("input"), err = e.target.querySelector(".err"), id = normTag(inp.value);
    if (!TAG_RE.test(id)) { err.textContent = t("badTag"); inp.focus(); return; }
    settings.player = "#" + id; settings.ownTag = !isTracked("#" + id); settings.welcomed = true; viewTag = null; saveSettings();
    history.replaceState(null, "", location.pathname + "#hoy");
    toast("✓ " + t("mineSaved"), "ok"); location.hash = "#hoy"; P = null; loadPlayer();
    return;
  }
  if (e.target.id === "findForm" || e.target.id === "findbar") {
    e.preventDefault();
    const inp = e.target.querySelector("input"), err = e.target.querySelector(".err");
    const id = normTag(inp.value);
    if (!TAG_RE.test(id)) { err.textContent = t("badTag"); inp.focus(); return; }
    err.textContent = "";
    if (!settings.player) { settings.player = "#" + id; settings.ownTag = true; saveSettings(); }
    settings.welcomed = true; saveSettings();
    $("findbar").hidden = true;
    viewPlayer(id);
    return;
  }
  if (e.target.id === "addstream") { e.preventDefault(); const v = $("streamch").value.trim().toLowerCase().replace(/^.*twitch\.tv\//, "").replace(/[^a-z0-9_]/g, ""); if (!v) return; settings.streams = [...(settings.streams || []).filter(x => x.ch !== v), { ch: v, name: v }]; saveSettings(); checkLive(v); render(); return; }
  if (e.target.id === "linkstream") { e.preventDefault(); const tg = e.target.dataset.tag, v = $("linkch").value.trim().toLowerCase().replace(/^.*twitch\.tv\//, "").replace(/[^a-z0-9_]/g, ""); settings.streams = (settings.streams || []).filter(x => x.tag !== tg && x.ch !== v); if (v) settings.streams.push({ ch: v, name: e.target.dataset.name || v, tag: tg }); saveSettings(); if (v) checkLive(v); toast("✓ " + t("saved"), "ok"); render(); return; }
  if (e.target.id === "addcoll") { e.preventDefault(); const v = $("colltxt").value.trim(); if (!v) return; my.coll = [...(my.coll || DEFAULT_COLL), { id: "u" + Date.now(), text: v, have: 0, total: 0 }]; saveMy(); render(); return; }
  if (e.target.id !== "addchk") return;
  e.preventDefault(); const v = $("chktxt").value.trim(); if (!v) return;
  my.checklist = [...my.checklist, { id: "u" + Date.now(), text: v }]; saveMy(); render();
});

// ───────── datos en directo (servidor opcional en Cloudflare) ─────────
const TAG_RE = /^[0289PYLQGRJCUV]{3,14}$/;
const normTag = x => String(x || "").trim().toUpperCase().replace(/^#/, "").replace(/O/g, "0").replace(/\s+/g, "");
const API = () => String(meta?.api || "").replace(/\/+$/, "");
async function apiGet(path) {
  const r = await fetch(API() + "/" + path, { cache: "no-store" });
  if (!r.ok) { const e = new Error("HTTP " + r.status); e.status = r.status; throw e; }
  return r.json();
}
const itemNames = a => (a || []).map(x => x?.name).filter(Boolean);
function slimApiPlayer(p) {
  return { tag: p.tag, name: p.name, icon: p.icon?.id ?? null, trophies: p.trophies, highestTrophies: p.highestTrophies, expLevel: p.expLevel,
    wins3v3: p["3vs3Victories"] ?? null, soloWins: p.soloVictories ?? null, duoWins: p.duoVictories ?? null,
    club: p.club?.name ? { tag: p.club.tag, name: p.club.name } : null,
    ranked: p.rankedRankName ? { name: p.rankedRankName, rank: p.rankedRank ?? null, elo: p.rankedElo ?? null, bestName: p.highestAllTimeRankedRankName || null, bestRank: p.highestAllTimeRankedRank ?? null, bestElo: p.highestAllTimeRankedElo ?? null, seasonBest: p.highestSeasonRankedRankName || null, seasonBestRank: p.highestSeasonRankedRank ?? null } : null,
    totalPrestige: p.totalPrestigeLevel ?? null, nameColor: p.nameColor || null, expPoints: p.expPoints ?? null, fame: p.fame ?? null, fameTier: p.fameTierName || null,
    records: { robo: p.bestRoboRumbleTime ?? null, bigBrawler: p.bestTimeAsBigBrawler ?? null }, champ: p.isQualifiedFromChampionshipChallenge ?? null,
    brawlers: (p.brawlers || []).map(b => ({ id: b.id, name: b.name, power: b.power, rank: b.rank, trophies: b.trophies, highestTrophies: b.highestTrophies, gadgets: itemNames(b.gadgets), starPowers: itemNames(b.starPowers), gears: itemNames(b.gears), hyperCharges: b.hyperCharges ? itemNames(b.hyperCharges) : null, gearIds: (b.gears || []).map(g => g.id), hcIds: (b.hyperCharges || []).map(h => h.id),
      prestige: b.prestigeLevel ?? null, streak: b.currentWinStreak ?? null, maxStreak: b.maxWinStreak ?? null, skin: b.skin?.name || null, buffies: b.buffies ? { g: !!b.buffies.gadget, s: !!b.buffies.starPower, h: !!b.buffies.hyperCharge } : null })) };
}
// Rivales y compañeros de una partida: [brawler, copas (o rango en clasificatoria), nivel de poder].
// Los bots de Brawl Stars aparecen con el nombre por defecto "Brawler" (su perfil real tiene nivel 1, 0 copas y ningún historial):
// se cuentan aparte y no entran en las medias ni en los counters.
const isBotP = p => !p?.tag || (window.BOTK && window.BOTK.has(p.tag)) || (p.name === "Brawler" && !(window.REALB && window.REALB.has(p.tag)));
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
  return out;
}
function slimApiBattle(b, tag) {
  const all = [...(b.battle?.players || []), ...((b.battle?.teams || []).flat())];
  const me = all.find(x => x.tag === "#" + tag), br = me?.brawler || me?.brawlers?.[0];
  return { t: b.battleTime, ev: { id: b.event?.id ?? null, mode: b.event?.mode || b.battle?.mode || null, map: b.event?.map || null }, mode: b.battle?.mode || b.event?.mode || null, type: b.battle?.type || null, result: b.battle?.result || null, rank: b.battle?.rank ?? null, tc: b.battle?.trophyChange ?? null, br: br ? { id: br.id, name: br.name, tr: br.trophies ?? null } : null, ...lobbyOf(b, "#" + tag) };
}
const slimApiClub = c => ({ tag: c.tag, name: c.name, badge: c.badgeId ?? null, description: c.description || "", type: c.type || null, trophies: c.trophies, requiredTrophies: c.requiredTrophies ?? null, members: (c.members || []).map(m => ({ tag: m.tag, name: m.name, role: m.role, trophies: m.trophies, icon: m.icon?.id ?? null })) });
function mergeB(a, b) { const m = new Map(); for (const x of [...a, ...b]) if (x?.t) m.set(x.t, x); const cut = Date.now() - 60 * 864e5; return [...m.values()].filter(x => parseBT(x.t).getTime() >= cut).sort((x, y) => y.t.localeCompare(x.t)); }
// "Guardar mi historial": la app pide al worker que siga este tag y la actualización automática guarda sus partidas.
window.FOLLOW_OK = false;
const ownUntracked = () => !viewTag && settings.ownTag && cur() && !isTracked(cur());
async function followReq(method) {
  const r = await fetch(API() + "/follow/" + cur().replace("#", ""), { method, cache: "no-store" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
async function checkFeatures() {
  if (!API()) return;
  try { const f = await (await fetch(API() + "/features", { cache: "no-store" })).json(); window.FOLLOW_OK = !!f.follow; window.FOLLOW_DAYS = f.days || 30; } catch { window.FOLLOW_OK = false; }
  if (window.FOLLOW_OK && settings.follow && settings.follow === cur() && ownUntracked()) followReq("POST").catch(() => {});
  render();
}
async function fetchLive(id) {
  const [pl, log] = await Promise.all([apiGet("players/" + id), apiGet("players/" + id + "/battlelog").catch(() => ({ items: [] }))]);
  return { P: slimApiPlayer(pl), battles: (log.items || []).map(b => slimApiBattle(b, id)) };
}

// ───────── carga de datos ─────────
let viewTag = null, liveAt = null, liveErr = null, liveBusy = false, savedSince = null;
const cur = () => viewTag || settings.player;
const isTracked = tag => (meta?.players || []).some(p => p.tag === tag);
async function loadPlayer() {
  const tag = cur(); if (!tag) { render(); return; }
  const id = tag.replace("#", ""), tracked = isTracked(tag);
  liveAt = null; liveErr = null; savedSince = null; cmpTag = null; closeN = 6; bulkMsg = "";
  for (const k of Object.keys(D)) if (k.startsWith("club")) delete D[k];
  if (tracked) {
    const dir = "data/" + encodeURIComponent(id) + "/";
    try { [P, battles, hist] = await Promise.all([getJSON(dir + "player.json"), getJSON(dir + "battles.json").catch(() => []), getJSON(dir + "history.json").catch(() => ({ days: {} }))]); }
    catch { P = null; }
  } else {
    P = ls.get("mc:p:" + id, null); battles = ls.get("mc:b:" + id, []); hist = ls.get("mc:h:" + id, { days: {} });
    // Partidas guardadas por la actualización automática (si este jugador activó "Guardar mi historial")
    const dir = "data/u/" + encodeURIComponent(id) + "/";
    const [sb, sh] = await Promise.all([getJSON(dir + "battles.json").catch(() => null), getJSON(dir + "history.json").catch(() => null)]);
    savedSince = sh?.since || (sb ? "?" : null);
    if (Array.isArray(sb)) battles = mergeB(battles, sb);
    if (sh?.days) hist = { days: { ...sh.days, ...hist.days } };
  }
  for (const b of P?.brawlers || []) ID_BY_NAME[String(b.name).toUpperCase()] = b.id;
  loadMy(); render();
  if (!API()) { if (!tracked) liveErr = "noapi"; render(); return; }
  liveBusy = true; paintChrome();
  try {
    const L = await fetchLive(id);
    P = L.P; battles = mergeB(battles, L.battles);
    hist = { days: { ...hist.days, [localKey(new Date())]: { total: P.trophies, b: Object.fromEntries(P.brawlers.map(b => [b.id, b.trophies])) } } };
    if (!tracked) { ls.set("mc:p:" + id, P); ls.set("mc:b:" + id, battles); const k = Object.keys(hist.days).sort().slice(-120); ls.set("mc:h:" + id, { days: Object.fromEntries(k.map(d => [d, hist.days[d]])) }); }
    liveAt = Date.now();
  } catch (e) { liveErr = e.status === 404 ? "notfound" : "neterr"; }
  liveBusy = false;
  loadMy();
  if (P && !viewTag) { my.queue = my.queue.filter(x => { const b = byId(x); return b && b.trophies < target(b); }); saveMy(); }
  render();
}
function viewPlayer(raw) {
  const id = normTag(raw);
  if (!TAG_RE.test(id)) return false;
  const tag = "#" + id;
  viewTag = tag === settings.player ? null : tag;
  P = null; battles = []; hist = { days: {} };
  if (route() === "ajustes" || route() === "pros") location.hash = "#hoy";
  window.scrollTo(0, 0);
  loadPlayer();
  return true;
}
let refreshing = false;
async function refresh() {
  if (refreshing) return; refreshing = true;
  const btn = $("refresh"), t0 = Date.now(), before = meta?.updatedAt;
  btn.classList.add("spin"); btn.disabled = true;
  $("upd").textContent = t("checking"); $("upd").classList.add("busy");
  document.body.classList.add("loading");
  for (const k in D) delete D[k];
  for (const k in others) delete others[k];
  await init();
  const wait = 900 - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  btn.classList.remove("spin"); btn.disabled = false; $("upd").classList.remove("busy"); document.body.classList.remove("loading");
  refreshing = false; paintChrome();
  const next = meta?.updatedAt ? Math.max(1, Math.round((new Date(meta.updatedAt).getTime() + 20 * 60e3 - Date.now()) / 60000)) : 20;
  if (liveAt) toast("✓ " + t("refLive"), "ok");
  else if (liveErr === "neterr") toast(t("liveFail"), "bad");
  else toast(meta?.updatedAt !== before ? "✓ " + t("refNew") : "✓ " + t("refSame", { n: next }), "ok");
  $("upd").classList.add("flash"); setTimeout(() => $("upd").classList.remove("flash"), 1600);
}
function toast(msg, kind = "") { const el = $("toast"); el.textContent = msg; el.className = "toast " + kind; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => el.hidden = true, 5000); }
async function init() {
  paintChrome();
  try { meta = await getJSON("data/meta.json"); } catch { meta = null; }
  try { rotation = await getJSON("data/rotation.json"); } catch { rotation = []; }
  try { if (!D.cat) D.cat = await getJSON("data/brawlers.json"); for (const b of D.cat || []) ID_BY_NAME[String(b.name).toUpperCase()] = b.id; } catch {}
  try { if (!D.modes) D.modes = await getJSON("data/gamemodes.json"); } catch { D.modes = {}; }
  await loadEs();
  try { window.REALB = new Set(await getJSON("data/bots-real.json")); } catch { window.REALB = new Set(); }
  try { window.BOTK = new Set(await getJSON("data/bots-known.json")); } catch { window.BOTK = new Set(); }
  try { if (!D.namesEs) D.namesEs = await getJSON("data/names-es.json"); } catch { D.namesEs = null; }
  const players = meta?.players || [];
  const urlTag = new URLSearchParams(location.search).get("tag");
  if (!settings.player || (!players.some(p => p.tag === settings.player) && !settings.ownTag)) { settings.player = players[0]?.tag || settings.player; saveSettings(); }
  if (urlTag && !init.urlDone) { init.urlDone = true; const id = normTag(urlTag); if (TAG_RE.test(id) && "#" + id !== settings.player) viewTag = "#" + id; }
  const sel = $("player");
  if (players.length > 1) { sel.hidden = false; sel.innerHTML = players.map(p => `<option value="${esc(p.tag)}" ${p.tag === settings.player ? "selected" : ""}>${esc(p.name)}</option>`).join(""); }
  await loadPlayer();
  checkFeatures();
}
init();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
