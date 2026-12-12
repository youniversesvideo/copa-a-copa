// Copa a Copa · views.js: pestañas principales (Hoy, Perfil, Metas, Brawlers, Análisis, Club, Colección, Pros, Meta, Guías, Historial, Ajustes)
// Los archivos se cargan en orden (ver index.html) y comparten el ámbito global.
// ───────── vista: hoy ─────────
let lastN = 8;
function vHoy() {
  const tb = todayBattles(), wins = tb.filter(isWin).length, tc = tb.reduce((s, b) => s + (b.tc || 0), 0);
  const now = Date.now();
  const active = rotation.filter(r => parseBT(r.start).getTime() <= now && parseBT(r.end).getTime() > now);
  const played = new Set(tb.map(b => String(b.ev?.id)));
  const evs = active.map(r => ({ ...r, done: played.has(String(r.ev.id)) })).sort((a, b) => a.done - b.done || parseBT(a.end) - parseBT(b.end));
  const done = new Set(my.done[dayKey()] || []);
  const left = my.checklist.filter(c => !done.has(c.id)).length;
  const hot = brawlers().filter(b => (b.streak || 0) >= 3).sort((a, b) => b.streak - a.streak).slice(0, 4);
  const play = viewTag ? "" : playCard();
  const prof0 = (P.ranked || P.soloWins != null) ? `<div class="box prof"><div class="pg">
    ${P.ranked ? `<div class="lg">${leagueImg(P.ranked, 54)}<div><span class="muted small">${t("rankedNow")}</span><b class="big2">${esc(league(P.ranked.name))}</b><small class="muted">${P.ranked.elo != null ? fmt(P.ranked.elo) + " elo" : ""}${P.ranked.bestName ? " · " + t("bestEver") + " " + esc(league(P.ranked.bestName)) : ""}</small></div></div>` : ""}
    <div><span class="muted small">${t("totalPrestige")}</span><b class="big2">${fmt(P.totalPrestige ?? brawlers().reduce((s, b) => s + prest(b.trophies), 0))}</b></div>
    ${P.soloWins != null ? `<div><span class="muted small">${t("winsTotal")}</span><b class="big2">${fmt((P.soloWins || 0) + (P.duoWins || 0) + (P.wins3v3 || 0))}</b><small class="muted">${t("winsSplit", { s: fmt(P.soloWins || 0), d: fmt(P.duoWins || 0), t: fmt(P.wins3v3 || 0) })}</small></div>` : ""}
    </div>${hot.length ? `<p class="hotline">${ui("fire", 18)} ${t("onStreak")} ${hot.map(b => `${brLink(b, `<b>${esc(b.nice)}</b>`)} ${b.streak}`).join(" · ")}</p>` : ""}</div>` : "";
  const mapsInfo = got("maps", "data/maps.json", {}) || {};
  const updM = meta?.updatedAt ? Math.round((Date.now() - new Date(meta.updatedAt)) / 60000) : null;
  const evN = settings.evN || 5, unplayed = evs.filter(e => !e.done).length;
  return `${!settings.welcomed && !viewTag ? findBox(true) : ""}${staleBox()}${followBox()}<div class="row" style="align-items:center"><h2 style="margin:0">${t("tabs.hoy")}</h2><button class="howbtn${settings.howSeen ? "" : " new"}" id="howBtn">${settings.howSeen ? "?" : ui("hello", 18) + " " + t("howShort")}</button></div><p class="sub">${esc(t("dayStarts", { h: String(rh()).padStart(2, "0") + ":00" }))}${liveAt ? " · ● " + t("live") : updM != null ? " · " + (updM < 1 ? t("updNow") : updM < 60 ? t("updMin", { n: updM }) : t("updH", { n: Math.round(updM / 60) })) : ""}</p>
  <div class="stats">
    <div class="st hl"><b>${wins}</b><span>${t("winsToday")}</span></div>
    <div class="st"><b class="${tc > 0 ? "up" : tc < 0 ? "down" : ""}">${sign(tc)}</b><span>${t("trophiesToday")}</span></div>
    <div class="st"><b>${tb.length}</b><span>${t("gamesToday")}</span></div>
    <div class="st"><b>${unplayed}</b><span>${L() === "es" ? "eventos sin jugar" : "events not played"}</span></div>
  </div>
  ${hot.length ? `<p class="hotline">${ui("fire", 18)} ${t("onStreak")} ${hot.map(b => `${brLink(b, `<b>${esc(b.nice)}</b>`)} ${b.streak}`).join(" · ")}</p>` : ""}
  ${play}
  <div class="cols">
    <div class="box"><h3>${t("lastGames")}</h3>
      ${battles.length ? `<ul class="ev">${battles.slice(0, lastN).map(b => gameRow(b)).join("")}</ul>
      <div class="morebar">${battles.length > lastN ? `<button id="lastMore">${t("seeMore", { n: Math.min(10, battles.length - lastN) })}</button>` : ""}${lastN > 8 ? `<button id="lastLess">${t("seeLess")}</button>` : ""}</div>` : `<p class="muted">${t("noGames")}</p>`}
    </div>
    <div>
      <div class="box"><div class="row"><h3 style="margin:0">${t("events")}</h3><span class="muted small">${t("evUnplayed", { n: unplayed, t: evs.length })}</span></div>
        ${evs.length ? `<ul class="evl">${evs.slice(0, evN).map(e => `<li><a class="evrow" href="#map-${esc(e.ev.id)}" style="--mc:${esc(modeMeta(e.ev.mode)?.color || "#ffc21a")}">
          <span class="evthumb">${mapImg(e.ev.id)}</span>
          <span class="evtxt"><b class="bn">${modeIcon(e.ev.mode, 22)}<span>${esc(mapNm(e.ev.map || ""))}</span></b><small class="muted">${esc(modeName(e.ev.mode))}${mapsInfo[e.ev.id]?.env ? " · " + esc(envName(mapsInfo[e.ev.id].env)) : ""} · ${esc(timeLeft(e))}</small></span>
          <span class="pill ${e.done ? "si" : "no"}">${e.done ? t("playedToday") : t("notPlayed")}</span></a></li>`).join("")}</ul><div class="morebar">${evs.length > evN ? `<button data-evn="${evs.length}">${t("seeMore", { n: evs.length - evN })}</button>` : ""}${evN > 5 ? `<button data-evn="5">${t("seeLess")}</button>` : ""}<a class="small" href="#mapas" style="align-self:center">${t("allMaps")} →</a></div>` : `<p class="muted">${t("noRotation")}</p>`}
      </div>
          <div style="margin-top:20px">${retosBox(wins, tc, evs, tb)}</div>
    </div>
  </div>`;
}

// ───────── vista: perfil ─────────
function vPerfil() {
  const mmss = v => v ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}` : "—";

  const list = brawlers(), cat = got("cat", "data/brawlers.json", []) || [];
  const owned = list.length, total = cat.length || null;
  const pr = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const b of list) pr[Math.min(3, prest(b.trophies))]++;
  const top = [...list].sort((a, b) => b.trophies - a.trophies).slice(0, 5);
  const streakNow = list.filter(b => (b.streak || 0) > 0).sort((a, b) => b.streak - a.streak).slice(0, 5);
  const streakMax = list.filter(b => b.maxStreak).sort((a, b) => b.maxStreak - a.maxStreak).slice(0, 5);
  const pw = Array.from({ length: 11 }, (_, i) => list.filter(b => b.power === i + 1).length), pwMax = Math.max(1, ...pw);
  const wins = (P.soloWins || 0) + (P.duoWins || 0) + (P.wins3v3 || 0);
  const pctW = v => wins ? Math.round(v / wins * 100) : 0;
  const sumC = f => list.reduce((x, b) => x + (f(b) || 0), 0), sumT = f => cat.reduce((x, b) => x + (f(b) || 0), 0);
  const coll = cat.length && list.some(b => Array.isArray(b.gadgets)) ? [["cGadgets", sumC(b => b.gadgets?.length), sumT(b => b.gadgets?.length)], ["cStar", sumC(b => b.starPowers?.length), sumT(b => b.starPowers?.length)], ["cHyper", sumC(b => b.hyperCharges?.length), sumT(b => b.hyperCharges?.length)]] : [];
  const row = (l, v) => `<div class="kv"><span>${l}</span><b>${v}</b></div>`;
  const rk = P.ranked;
  return `<div class="pcard">
    <div class="pid">${pIcon(P.icon, 72)}<div><h2>${esc(clean(P.name))}</h2>
      <p><button class="tagchip" id="copyTag" title="${t("copyTag")}">${esc(P.tag)} <span aria-hidden="true">⧉</span></button>${P.club ? ` · ${clubLink(P.club, esc(clean(P.club.name)))}` : ""}${P.expLevel ? ` · ${t("level")} ${P.expLevel}` : ""}</p></div></div>
    <div class="pact">${favBtn(P.tag, P.name, true)}<button class="hot" id="shareCard">${t("shareCard")}</button><button id="shareProf">${t("shareProfile")}</button></div>
  </div>
  <div class="stats">
    <div class="st hl"><b>${fmt(P.trophies)}</b><span>${t("totalTrophies")}</span></div>
    <div class="st"><b>${fmt(P.highestTrophies)}</b><span>${t("bestTrophies")}</span></div>
    <div class="st"><b>${fmt(P.totalPrestige ?? list.reduce((s, b) => s + prest(b.trophies), 0))}</b><span>${t("totalPrestige")}</span></div>
    <div class="st"><b>${owned}${total ? "/" + total : ""}</b><span>${t("cBrawlers")}</span></div>
  </div>
  <div class="cols">
    <div class="box"><h3>${t("rankedTitle")}</h3>
      ${rk ? `<div class="league lg">${leagueImg(rk, 72)}<div><b class="big2">${esc(league(rk.name))}</b>${rk.elo != null ? `<span>${fmt(rk.elo)} elo</span>` : ""}</div></div>
        ${row(t("seasonBest"), esc(league(rk.seasonBest)))}${row(`<span class="cell-i">${leagueImg(rk, 26, true)}${t("allTimeBest")}</span>`, esc(league(rk.bestName)) + (rk.bestElo != null ? ` · ${fmt(rk.bestElo)} elo` : ""))}` : `<p class="muted">${t("noRanked")}</p>`}
    </div>
    <div class="box"><h3>${t("winsTitle")}</h3>
      <div class="league"><b class="big2">${fmt(wins)}</b><span>${t("winsTotal")}</span></div>
      ${hbar(t("solo"), pctW(P.soloWins), fmt(P.soloWins || 0), pctW(P.soloWins) + " %")}
      ${hbar(t("duo"), pctW(P.duoWins), fmt(P.duoWins || 0), pctW(P.duoWins) + " %")}
      ${hbar("3c3 / 3v3", pctW(P.wins3v3), fmt(P.wins3v3 || 0), pctW(P.wins3v3) + " %")}
    </div>
  </div>
  <div class="cols" style="margin-top:20px">
    <div class="box"><h3>${t("topBrawlers")}</h3>${top.map((b, i) => row(`${brN(b, `<span class="cell-i">${brImg(b, 30)}${i + 1}. ${esc(b.nice)}</span>`)}${prest(b.trophies) ? ` <span class="tag p">P${prest(b.trophies)}</span>` : ""}`, fmt(b.trophies))).join("")}</div>
    <div class="box"><h3>${t("prestigeDist")}</h3>
      ${[0, 1, 2, 3].map(k => hbar(k === 0 ? t("noPrestige") : k === 3 ? t("ms.p", { n: "3+" }) : t("ms.p", { n: k }), Math.round(pr[k] / Math.max(1, owned) * 100), pr[k], "")).join("")}
    </div>
  </div>
  <div class="cols" style="margin-top:20px">
    <div class="box"><h3 class="ihead">${ui("fire", 22)} ${t("streaksNow")}</h3>${streakNow.length ? streakNow.map(b => row(brN(b, `<span class="cell-i">${brImg(b, 28)}${esc(b.nice)}</span>`), b.streak)).join("") : `<p class="muted">—</p>`}
      <h3 style="margin-top:16px">${t("streaksMax")}</h3>${streakMax.length ? streakMax.map(b => row(brN(b, `<span class="cell-i">${brImg(b, 28)}${esc(b.nice)}</span>`), b.maxStreak)).join("") : `<p class="muted">—</p>`}</div>
    <div class="box"><h3>${t("powerDist")}</h3>
      <div class="vb">${pw.map((v, i) => `<div><b style="bottom:calc(${v / pwMax * 80}% + 22px)">${v || ""}</b><i style="height:${v / pwMax * 80}%;background:${i === 10 ? "var(--g)" : "var(--y)"}"></i><span>${i + 1}</span></div>`).join("")}</div>

    </div>
  </div>
  <div class="box" style="margin-top:20px"><h3>${t("moreData")}</h3><div class="kvg">
    ${row(t("level"), `${fmt(P.expLevel)}${P.expPoints != null ? ` <small class="muted">(${fmt(P.expPoints)} XP)</small>` : ""}`)}
    ${P.fameTier ? row(t("fame"), esc(pretty(P.fameTier)) + (P.fame ? ` · ${fmt(P.fame)}` : "")) : ""}
    ${P.records?.robo ? row(t("recRobo"), mmss(P.records.robo)) : ""}${P.records?.bigBrawler ? row(t("recBig"), mmss(P.records.bigBrawler)) : ""}
    ${P.champ != null ? row(t("champ"), P.champ ? "✓ " + t("yes") : t("no")) : ""}
    ${P.nameColor ? row(t("nameColor"), `<span class="swatch" style="background:${esc("#" + String(P.nameColor).slice(-6))}"></span>`) : ""}
    ${row(t("brawlersMax"), `${list.filter(b => b.power >= 11).length} / ${owned}`)}
    ${row(t("trophiesAvg"), fmt(Math.round(P.trophies / Math.max(1, owned))))}
  </div></div>

`;
}

// ───────── vista: metas ─────────
function vMetas() {
  const list = brawlers();
  const qActive = my.queue.map(byId).filter(b => b && b.trophies < target(b));
  const cur = qActive[0], a = sdAvg();
  let now = `<div class="now"><div class="lbl">${t("currentGoal")}</div><h2>${t("pickOne")}</h2><div class="goal">${t("pickHint")}</div></div>`;
  if (cur) {
    const tg = target(cur), rem = tg - cur.trophies;
    now = `<div class="now">${brImg(cur, 96).replace('class="gi br"', 'class="gi br nowimg"')}<div class="lbl">${t("currentGoal")}</div><h2>${brLink(cur, esc(cur.nice))}</h2>
    <div class="goal">${fmt(cur.trophies)} → ${fmt(tg)} ${t("trophies")}${goalOf(cur) ? "" : " · " + msName(tg)}</div>
    <div class="bar"><i style="width:${pct(cur)}%"></i></div>
    <div class="nums"><div><b>${fmt(rem)}</b>${t("trophiesLeft")}</div><div><b>${games(rem)}</b>${t("sdGames")}</div></div></div>`;
  }
  const closeAll = list.filter(b => !my.queue.includes(String(b.id))).sort((x, y) => (target(x) - x.trophies) - (target(y) - y.trophies)), close = closeAll.slice(0, closeN);
  const withGoal = list.filter(goalOf);
  const tot = list.reduce((s, b) => s + b.trophies, 0);
  return `<h2>${t("tabs.metas")}</h2>${now}
  <div class="stats">
    <div class="st"><b>${fmt(tot)}</b><span>${t("totalTrophies")}</span></div>
    <div class="st"><b>${list.reduce((s, b) => s + prest(b.trophies), 0)}</b><span>${t("totalPrestige")}</span></div>
    <div class="st"><b>${list.filter(b => b.trophies >= 750).length}/${list.length}</b><span>${t("withSkin")}</span></div>
    <div class="st"><b>${games(list.reduce((s, b) => s + Math.max(0, 750 - b.trophies), 0))}</b><span>${t("allTo750")}</span></div>
  </div>
  <div class="cols">
    <div class="box"><h3>${t("queue")}</h3>
      ${qActive.length ? `<ol class="queue">${qActive.map((b, i) => `<li><div class="li-i">${brN(b, brImg(b, 36))}<div><b>${brN(b, `${i + 1}. ${esc(b.nice)}`)}</b><small>${fmt(b.trophies)} → ${fmt(target(b))} · ${games(target(b) - b.trophies)} ${t("games")}</small></div></div><button data-up="${b.id}" aria-label="${t("up")}">↑</button><button data-q="${b.id}" aria-label="${t("remove")}">✕</button></li>`).join("")}</ol>` : `<p class="muted">${t("queueEmpty")}</p>`}
      <p class="muted small">${t("queueNote")}</p>
    </div>
    <div class="box"><h3>${t("closest")}</h3>
      <ol class="queue">${close.map(b => `<li><div class="li-i">${brN(b, brImg(b, 36))}<div><b>${brN(b, esc(b.nice))}</b><small>${esc(t("left", { n: fmt(target(b) - b.trophies), m: goalOf(b) ? fmt(target(b)) : msName(target(b)) }))}</small></div></div><span></span><button class="hot" data-q="${b.id}">${t("toQueue")}</button></li>`).join("")}</ol>
      <div class="morebar">${closeAll.length > closeN ? `<button id="more">${t("seeMore", { n: Math.min(6, closeAll.length - closeN) })}</button>` : ""}${closeN > 6 ? `<button id="less">${t("seeLess")}</button>` : ""}</div>
    </div>
  </div>
  <div class="box" style="margin-top:20px"><h3>${t("allGoal")}</h3>
    <div class="bulk"><label for="bulkv">${t("allGoalLbl")}</label><input id="bulkv" type="number" value="${bulkV}" min="1" step="50"><button class="hot" id="bulkb">${t("apply")}</button><button id="bulkc">${t("clearGoals")}</button></div>
    ${bulkMsg ? `<p class="okmsg" role="status">${esc(bulkMsg)}</p>` : ""}
    <p class="muted small">${t("goalCount", { n: withGoal.length, g: games(withGoal.reduce((x, b) => x + target(b) - b.trophies, 0)) })}</p>
    <p class="muted small">${t("avgLine", { v: fmt1(a.v), src: a.n ? t("avgReal", { n: a.n }) : t("avgDef") })}${settings.avg > 0 ? t("avgYours", { v: settings.avg }) : ""}</p>
  </div>`;
}

// ───────── vista: brawlers ─────────
function vBrawlers() {
  let list = brawlers();
  if (search) list = list.filter(b => b.nice.toLowerCase().includes(search));
  list = list.filter(b => filter === "all" || (filter === "u750" && b.trophies < 750) || (filter === "u1000" && b.trophies >= 750 && b.trophies < 1000) || (filter === "p" && b.trophies >= 1000) || (filter === "goal" && goalOf(b)));
  list.sort((x, y) => sortBy === "low" ? x.trophies - y.trophies : sortBy === "high" ? y.trophies - x.trophies : sortBy === "az" ? x.nice.localeCompare(y.nice) : sortBy === "today" ? (deltaToday(y) || 0) - (deltaToday(x) || 0) : sortBy === "streak" ? (y.streak || 0) - (x.streak || 0) || (y.maxStreak || 0) - (x.maxStreak || 0) : (nextMs(x.trophies) - x.trophies) - (nextMs(y.trophies) - y.trophies));
  const F = [["all", "fAll"], ["u750", "fU750"], ["u1000", "fU1000"], ["p", "fP"], ["goal", "fGoal"]];
  const S = [["close", "sClose"], ["low", "sLow"], ["high", "sHigh"], ["today", "sToday"], ["streak", "sStreak"], ["az", "sAz"]];
  return `<h2>${t("tabs.brawlers")}</h2>
  <div class="tools"><input type="search" id="q" placeholder="${esc(t("search"))}" value="${esc(search)}">
    <div class="chips">${F.map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${t(l)}</button>`).join("")}</div>
    <select id="sort" aria-label="${t("sort")}">${S.map(([v, l]) => `<option value="${v}" ${v === sortBy ? "selected" : ""}>${t(l)}</option>`).join("")}</select></div>
  <div class="grid">${list.map(b => {
    const tg = target(b), p = prest(b.trophies), inQ = my.queue.includes(String(b.id)), d = deltaToday(b);
    return `<div class="b${inQ ? " on" : ""}">
      <div class="r1"><h3 class="bn">${brLink(b, brImg(b, 44) + `<span>${esc(b.nice)}</span>`)}</h3><span class="tags">${(b.streak || 0) >= 3 ? `<span class="tag hot" title="${t("streakNow")}">${ui("fire", 14)} ${b.streak}</span>` : ""}${p ? `<span class="tag p">P${p}</span>` : b.trophies >= 750 ? `<span class="tag">${t("skin")}</span>` : ""}</span></div>
      <div class="bar"><i style="width:${pct(b)}%"></i></div>
      <div class="meta"><span><b>${fmt(b.trophies)}</b> → ${fmt(tg)}${goalOf(b) ? "" : " (" + msName(tg) + ")"}</span><span>${games(tg - b.trophies)} ${t("games")}</span></div>
      ${b.skin || b.maxStreak ? `<div class="meta"><span>${b.skin ? "🎨 " + esc(pretty(b.skin)) : ""}</span>${b.maxStreak ? `<span>${t("maxStreak")} ${b.maxStreak}</span>` : ""}</div>` : ""}
      <div class="meta"><span>${t("power")} ${esc(b.power)} · ${t("best")} ${fmt(b.highestTrophies)}</span>${d ? `<span class="${d > 0 ? "up" : "down"}">${sign(d)} ${t("today")}</span>` : ""}</div>
      <div class="r4"><label for="g-${b.id}">${t("myGoal")}</label><input id="g-${b.id}" type="number" min="0" step="25" placeholder="${t("auto")}" value="${my.goals[b.id] ?? ""}" data-g="${b.id}"><button class="${inQ ? "in" : ""}" data-q="${b.id}">${inQ ? t("inQueue") : t("goal")}</button></div>
    </div>`;
  }).join("") || `<p class="muted">${t("noMatch")}</p>`}</div>`;
}

// ───────── vista: análisis ─────────
const winPct = arr => arr.length ? Math.round(arr.filter(isWin).length / arr.length * 100) : 0;
const avgTc = arr => { const v = arr.filter(b => typeof b.tc === "number"); return v.length ? v.reduce((s, b) => s + b.tc, 0) / v.length : 0; };
function group(arr, keyFn) { const m = new Map(); for (const b of arr) { const k = keyFn(b); if (k == null) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(b); } return m; }
function inPeriod(list) {
  if (settings.period === "all") return list;
  const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - ((+settings.period || 7) - 1));
  return list.filter(b => parseBT(b.t) >= from);
}
function summary(list) {
  const days = new Set(list.map(b => localKey(parseBT(b.t)))).size || 1;
  const solo = list.filter(b => /solo/i.test(modeOf(b)) && b.rank != null);
  const modes = [...group(list, modeOf)].sort((a, b) => b[1].length - a[1].length);
  const brs = [...group(list, b => b.br?.name)].sort((a, b) => b[1].length - a[1].length);
  return { n: list.length, wr: winPct(list), tc: avgTc(list), perDay: list.length / days, top4: solo.length ? Math.round(solo.filter(b => b.rank <= 4).length / solo.length * 100) : null, mode: modes[0]?.[0], br: brs[0]?.[0] };
}
const hbar = (label, p, val, n, pre = "") => { const h = /^<a class="blink" href="(#brawler-[^"]+)"/.exec(pre || ""); return `<div class="hb"><span class="l" title="${esc(label)}">${pre}${h ? `<a class="blink" href="${h[1]}">${esc(label)}</a>` : esc(label)}</span><div class="bar"><i class="${p >= 55 ? "hi" : p >= 45 ? "mid" : "lo"}" style="width:${Math.max(2, p)}%"></i></div><span class="v">${val}${n === "" || n == null ? "" : ` <small>· ${n}</small>`}</span></div>`; };


// ───────── enfrentamientos de la comunidad (brawler contra brawler) ─────────
const MU = () => got("mu", "data/matchups.json", null);
const muSet = ty => { const m = D.mu; return m ? (m[ty] && Object.keys(m[ty]).length ? m[ty] : m.all) : null; };
const UP = s => String(s || "").toUpperCase();
// % de victorias de A contra B, ajustado hacia el 50 % cuando hay pocos datos
function muWr(a, b, ty = "all") { const x = muSet(ty)?.[UP(a)]?.[UP(b)]; if (!x) return null; return { n: x[0], wr: Math.round((x[1] + 25) / (x[0] + 50) * 1000) / 10 }; }
function countersOf(name, ty, k = 6, minN = 60) {
  const row = muSet(ty)?.[UP(name)] || {};
  const l = Object.entries(row).filter(([, x]) => x[0] >= minN).map(([o, x]) => ({ name: o, n: x[0], wr: Math.round((x[1] + 25) / (x[0] + 50) * 1000) / 10 }));
  return { bad: [...l].sort((a, b) => a.wr - b.wr).slice(0, k), good: [...l].sort((a, b) => b.wr - a.wr).slice(0, k) };
}
// quién gana mejor a un brawler (los que mejor % tienen contra él)
function beatersOf(name, ty, minN = 60) {
  const set = muSet(ty) || {}; const out = [];
  for (const [a, row] of Object.entries(set)) { const x = row[UP(name)]; if (x && x[0] >= minN) out.push({ name: a, n: x[0], wr: Math.round((x[1] + 25) / (x[0] + 50) * 1000) / 10 }); }
  return out.sort((a, b) => b.wr - a.wr);
}
function countersBox(name) {
  const m = MU(); if (m === undefined) return ""; if (!m) return "";
  const ty = ptype(), c = countersOf(name, ty);
  if (!c.bad.length) return "";
  const row = x => hbar(pretty(x.name), Math.round(x.wr), x.wr + " %", x.n, brLink({ name: x.name }, brImg({ name: x.name }, 22)));
  return `<div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("cntT", { b: esc(pretty(name)) })}</h3>${ptypeSeg()}</div>
    <div class="rivg"><div><h4>${ui("down")} ${t("cntBad")}</h4>${c.bad.map(row).join("")}</div><div><h4>${ui("up")} ${t("cntGood")}</h4>${c.good.map(row).join("")}</div></div>
    <p class="muted small">${t("cntNote", { d: m.days || 7 })}</p></div>`;
}

// ───────── tus rivales: nivel del lobby, counters y compañeros ─────────
const RANK_NAMES = (() => { const out = []; for (const tr of ["BRONZE", "SILVER", "GOLD", "DIAMOND", "MYTHIC", "LEGENDARY", "MASTERS"]) for (const r of ["I", "II", "III"]) out.push(tr + " " + r); out.push("PRO"); return out; })();
const rankName = n => n >= 1 && n <= 22 ? league(RANK_NAMES[Math.round(n) - 1]) : "—";

function botsBlock(list) {
  const wb = list.filter(b => b.bot?.[0] > 0); if (!wb.length) return "";
  const tot = list.reduce((a, b) => a + (b.bot?.[0] || 0) + (b.lo?.[2] || 0), 0), nb = list.reduce((a, b) => a + (b.bot?.[0] || 0), 0);
  const sd = list.filter(b => /showdown/i.test(modeOf(b) || "")), sdb = sd.filter(b => b.bot?.[0] > 0);
  const withB = winPct(wb), noB = list.filter(b => !b.bot?.[0]);
  return `<div class="note" style="margin-top:14px"><b class="ihead">${ui("bot")} ${t("botsT")}</b><p class="small" style="margin:4px 0 0">${t("botsLine", { p: Math.round(wb.length / list.length * 100), r: Math.round(nb / Math.max(1, tot) * 100), sd: sd.length ? Math.round(sdb.length / sd.length * 100) : 0 })} ${noB.length >= 5 ? t("botsWr", { a: withB, b: winPct(noB) }) : ""}</p><p class="muted small" style="margin:4px 0 0">${t("botsHow")}</p></div>`;
}
function rivalTips(list, { gP, hard, avgW }) {
  const tips = [];
  // 1. desventaja de nivel con un brawler concreto
  if (gP.s.length >= 6 && winPct(gP.s) <= winPct([...gP.e, ...gP.w]) - 8) {
    const byB = [...group(gP.s, b => b.br?.name)].filter(([n]) => n).sort((a, b) => b[1].length - a[1].length)[0];
    if (byB && byB[1].length >= 4) tips.push({ i: ui("bolt", 26), h: t("tipPwH"), b: t("tipPwB", { b: brN(byB[0], esc(pretty(byB[0]))), n: byB[1].length, p: winPct(byB[1]), e: winPct([...gP.e, ...gP.w]) }) });
  }
  // 2. counters personales cruzados con la comunidad
  for (const h of hard.slice(0, 3)) {
    const vsG = list.filter(b => (b.op || []).some(o => o[0] === h.name));
    const mine = [...group(vsG, b => b.br?.name)].filter(([n]) => n).sort((a, b) => b[1].length - a[1].length)[0]; if (!mine || mine[1].length < 2) continue;
    const myB = mine[0], c = muWr(myB, h.name);
    const alt = beatersOf(h.name, "all").filter(x => x.name !== UP(myB) && brawlers().some(y => UP(y.name) === x.name)).slice(0, 2);
    const altTxt = alt.length ? " " + t("tipAlt", { l: alt.map(x => `${brN(x.name, esc(pretty(x.name)))} (${Math.round(x.wr)} %)`).join(", ") }) : "";
    if (c && c.n >= 60 && c.wr < 49) tips.push({ i: ui("down", 26), h: t("tipCntH", { e: esc(pretty(h.name)) }), b: t("tipCntYes", { b: brN(myB, esc(pretty(myB))), e: brN(h.name, esc(pretty(h.name))), p: winPct(mine[1]), n: mine[1].length, c: c.wr, cn: fmt(c.n) }) + altTxt });
    else if (c && c.n >= 60) tips.push({ i: ui("luck", 26), h: t("tipCntH", { e: esc(pretty(h.name)) }), b: t("tipCntNo", { b: brN(myB, esc(pretty(myB))), e: brN(h.name, esc(pretty(h.name))), p: winPct(mine[1]), n: mine[1].length, c: c.wr, cn: fmt(c.n) }) });
  }
  // 3. clasificatoria: a quién vetar
  const rk = list.filter(b => b.type === "soloRanked");
  if (rk.length >= 8) {
    const vs = new Map(); for (const b of rk) for (const o of b.op || []) { const x = vs.get(o[0]) || { n: 0, w: 0 }; x.n++; x.w += isWin(b) ? 1 : 0; vs.set(o[0], x); }
    const ban = [...vs].filter(([, x]) => x.n >= 3).map(([n, x]) => ({ n, g: x.n, wr: Math.round(x.w / x.n * 100) })).sort((a, b) => a.wr - b.wr)[0];
    if (ban && ban.wr < 40) tips.push({ i: ui("ban", 26), h: t("tipBanH"), b: t("tipBanB", { e: brN(ban.n, esc(pretty(ban.n))), p: ban.wr, n: ban.g }) });
  }
  if (!tips.length) return "";
  return `<h4 style="margin:16px 0 6px">${ui("tip")} ${t("tipsT")}</h4><ul class="tipl">${tips.map(x => `<li><span class="ti">${x.i}</span><div><b>${x.h}</b><p>${x.b}</p></div></li>`).join("")}</ul>`;
}

function rivalsBox(sel) {
  const withLo = sel.filter(b => b.lo);
  MU();
  if (!withLo.length) return `<div class="box" style="margin-top:20px"><h3>${t("rivT")}</h3><p class="muted">${t("rivSoon")}</p></div>`;
  const bucket = (arr, f) => { const g = { s: [], e: [], w: [] }; for (const b of arr) { const k = f(b); if (k) g[k].push(b); } return g; };
  const bars = (g, lbls) => ["s", "e", "w"].map(k => g[k].length ? hbar(lbls[k], winPct(g[k]), winPct(g[k]) + " %", g[k].length) : "").join("");
  // copas (camino de trofeos)
  const tro = withLo.filter(b => b.type === "ranked" && b.br?.tr > 0 && b.lo[0] != null);
  const gT = bucket(tro, b => { const r = b.lo[0] / b.br.tr; return r > 1.15 ? "s" : r < 0.87 ? "w" : "e"; });
  const avgOppT = tro.length ? Math.round(tro.reduce((a, b) => a + b.lo[0], 0) / tro.length) : null, avgMeT = tro.length ? Math.round(tro.reduce((a, b) => a + b.br.tr, 0) / tro.length) : null;
  // nivel de poder
  const pwr = withLo.filter(b => b.pw && b.lo[1]);
  const gP = bucket(pwr, b => { const d = b.lo[1] - b.pw; return d >= 0.5 ? "s" : d <= -0.5 ? "w" : "e"; });
  const avgOppP = pwr.length ? (pwr.reduce((a, b) => a + b.lo[1], 0) / pwr.length).toFixed(1) : null, avgMeP = pwr.length ? (pwr.reduce((a, b) => a + b.pw, 0) / pwr.length).toFixed(1) : null;
  // clasificatoria: en estas partidas las "copas" del brawler son el rango (1–22)
  const rk = withLo.filter(b => b.type === "soloRanked" && b.lo[0] != null && b.lo[0] <= 22 && b.br?.tr != null && b.br.tr <= 22);
  const gR = bucket(rk, b => { const d = b.lo[0] - b.br.tr; return d >= 1 ? "s" : d <= -1 ? "w" : "e"; });
  const avgOppR = rk.length ? rk.reduce((a, b) => a + b.lo[0], 0) / rk.length : null, avgMeR = rk.length ? rk.reduce((a, b) => a + b.br.tr, 0) / rk.length : null;
  // counters y compañeros
  const vs = new Map(), wi = new Map();
  for (const b of withLo) { const w = isWin(b) ? 1 : 0; for (const o of b.op || []) { const x = vs.get(o[0]) || { n: 0, w: 0 }; x.n++; x.w += w; vs.set(o[0], x); } for (const m of b.mt || []) { const x = wi.get(m[0]) || { n: 0, w: 0 }; x.n++; x.w += w; wi.set(m[0], x); } }
  const minN = Math.max(3, Math.round(withLo.length / 60));
  const lst = m => [...m].filter(([, x]) => x.n >= minN).map(([name, x]) => ({ name, n: x.n, wr: Math.round(x.w / x.n * 100) }));
  const avgW = winPct(withLo), hard = lst(vs).filter(x => x.wr < avgW).sort((a, b) => a.wr - b.wr || b.n - a.n).slice(0, 6), easy = lst(vs).filter(x => x.wr >= avgW).sort((a, b) => b.wr - a.wr || b.n - a.n).slice(0, 6), mates = lst(wi).sort((a, b) => b.wr - a.wr || b.n - a.n).slice(0, 6);
  const brRow = x => hbar(pretty(x.name), x.wr, x.wr + " %", x.n, brLink({ name: x.name }, brImg({ name: x.name }, 22)));
  const L3 = { s: t("rivStronger"), e: t("rivEven"), w: t("rivWeaker") }, P3 = { s: t("rivOutPw"), e: t("rivEvenPw"), w: t("rivUpPw") }, R3 = { s: t("rivHigherR"), e: t("rivSameR"), w: t("rivLowerR") };
  return `<div class="box" style="margin-top:20px"><h3>${t("rivT")}</h3><p class="muted small">${t("rivIntro", { n: withLo.length })}</p>
    <div class="rivg">
      ${tro.length ? `<div><h4>${ui("trophy")} ${t("rivTrophy")}</h4><p class="cmpv"><span>${t("you")}: <b>${fmt(avgMeT)}</b></span><span>${t("rivals")}: <b>${fmt(avgOppT)}</b></span></p>${bars(gT, L3)}<p class="muted small">${t("rivTrophyNote")}</p></div>` : ""}
      ${pwr.length ? `<div><h4>${ui("bolt")} ${t("rivPower")}</h4><p class="cmpv"><span>${t("you")}: <b>${avgMeP}</b></span><span>${t("rivals")}: <b>${avgOppP}</b></span></p>${bars(gP, P3)}<p class="muted small">${t("rivPowerNote")}</p></div>` : ""}
      ${rk.length ? `<div><h4>${ui("rank")} ${t("rivRanked")}</h4><p class="cmpv"><span>${t("you")}: <b>${esc(rankName(avgMeR))}</b></span><span>${t("rivals")}: <b>${esc(rankName(avgOppR))}</b></span></p>${bars(gR, R3)}<p class="muted small">${t("rivRankedNote")}</p></div>` : ""}
    </div>
    ${botsBlock(withLo)}
    ${rivalTips(withLo, { gP, hard, avgW })}
    ${hard.length || mates.length ? `<div class="rivg" style="margin-top:14px">
      ${hard.length ? `<div><h4>${ui("down")} ${t("rivHard")}</h4>${hard.map(brRow).join("")}</div>` : ""}
      ${easy.length ? `<div><h4>${ui("up")} ${t("rivEasy")}</h4>${easy.map(brRow).join("")}</div>` : ""}
      ${mates.length ? `<div><h4>${ui("mates")} ${t("rivMates")}</h4>${mates.map(brRow).join("")}</div>` : ""}
    </div><p class="muted small">${t("rivCountersNote", { n: minN })}</p>` : ""}
  </div>`;
}

// "Guardar mi historial" (solo para tu propio tag cuando no está en config.json)
function followBox(full = false) {
  if (!window.FOLLOW_OK || !ownUntracked()) return "";
  if (settings.follow === cur()) return full ? `<div class="box follow on"><h3>${ui("record", 22)} ${t("followIsOn")}</h3><p class="muted small">${t("followIsOnTxt")}${savedSince && savedSince !== "?" ? " " + t("followSince", { d: esc(savedSince) }) + "." : ""} ${t("followPriv", { d: window.FOLLOW_DAYS || 30 })}</p><button id="followOff">${t("followOff")}</button></div>` : "";
  if (settings.followNo && !full) return "";
  return `<div class="box follow"><h3>${ui("record", 22)} ${t("followT")}</h3><p>${t("followTxt")}</p><p class="muted small">${t("followPriv", { d: window.FOLLOW_DAYS || 30 })}</p><div class="row" style="justify-content:flex-start;gap:8px"><button class="pri" id="followOn">${t("followOn")}</button>${full ? "" : `<button id="followLater">${t("followLater")}</button>`}</div></div>`;
}
function staleBox() {
  if (!meta?.updatedAt) return "";
  const h = Math.floor((Date.now() - new Date(meta.updatedAt)) / 36e5);
  return h >= 4 ? `<div class="box stale"><b>${t("staleT", { h })}</b><p class="muted small">${t("staleTxt")}</p></div>` : "";
}
function vAnalisis() {
  const noBots = settings.noBots === true;
  const all = noBots ? battles.filter(b => b.lo && !b.bot?.[0] && !b.bot?.[1]) : battles, sel = inPeriod(all);
  const spanDays = all.length ? Math.max(1, Math.round((Date.now() - parseBT(all[all.length - 1].t)) / 864e5)) : 0;
  const head = `<div class="row"><h2 style="margin:0">${t("analysis")}</h2><div class="seg" role="group" aria-label="${t("period")}">${[7, 14, 30].map(n => `<button class="chip" data-per="${n}" aria-pressed="${String(settings.period || 7) === String(n)}">${t("dN", { n })}</button>`).join("")}<button class="chip" data-per="all" aria-pressed="${settings.period === "all"}">${esc(t("dAll", { n: spanDays }))}</button></div></div>`;
  const botRow = `<div class="row botrow"><button class="chip" id="noBots" aria-pressed="${noBots}">${ui("bot", 16)} ${t("noBotsBtn")}</button><span class="muted small">${noBots ? t("noBotsOn", { n: all.length }) : t("noBotsOff")}</span></div>`;
  if (!sel.length) return head + `<div class="empty">${t("noBattles")}</div>`;
  const s = summary(sel);
  const modes = [...group(sel, modeOf)].filter(([, a]) => a.length >= 3).map(([m, a]) => ({ m, a, wr: winPct(a) })).sort((x, y) => y.a.length - x.a.length);
  const brs = [...group(sel, b => b.br?.name)].filter(([, a]) => a.length >= 3).map(([n, a]) => ({ n, a, wr: winPct(a), tc: avgTc(a), net: a.reduce((x, b) => x + (b.tc || 0), 0) })).sort((x, y) => y.a.length - x.a.length);
  const best = [...brs].sort((x, y) => y.tc - x.tc)[0];
  // puestos en supervivencia
  const soloR = sel.filter(b => /solo/i.test(modeOf(b)) && b.rank != null), duoR = sel.filter(b => /duo/i.test(modeOf(b)) && b.rank != null);
  const places = (arr, max) => { const c = Array.from({ length: max }, (_, i) => arr.filter(b => b.rank === i + 1).length); const m = Math.max(1, ...c); return `<div class="vb">${c.map((v, i) => `<div><b style="bottom:calc(${v / m * 100}% * .8 + 22px)">${v || ""}</b><i style="height:${v / m * 80}%;background:${i < (max === 10 ? 4 : 2) ? "var(--g)" : "var(--p)"}"></i><span>${i + 1}º</span></div>`).join("")}</div>`; };
  // franjas horarias de 4 h
  const blocks = Array.from({ length: 6 }, (_, i) => { const a = sel.filter(b => Math.floor(parseBT(b.t).getHours() / 4) === i); return { h: `${String(i * 4).padStart(2, "0")}–${String(i * 4 + 4).padStart(2, "0")} h`, a, wr: winPct(a) }; });
  // copas por día (últimos 14 días de todo el registro)
  const dayMap = group(all, b => localKey(parseBT(b.t)));
  const dl = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = localKey(d), a = dayMap.get(k) || []; return { d, n: a.length, v: a.reduce((x, b) => x + (b.tc || 0), 0) }; });
  // consejos
  const tips = [];
  const m5 = modes.filter(x => x.a.length >= 5).sort((a, b) => b.wr - a.wr);
  if (m5.length) tips.push(t("tipBestMode", { m: esc(modeName(m5[0].m)), p: m5[0].wr }));
  if (m5.length > 1 && m5[m5.length - 1].wr < 45) tips.push(t("tipWorstMode", { m: esc(modeName(m5[m5.length - 1].m)), p: m5[m5.length - 1].wr }));
  const bad = brs.filter(x => x.a.length >= 4 && x.tc < 0).sort((a, b) => a.tc - b.tc)[0];
  if (bad) tips.push(t("tipBadBrawler", { b: brN(bad.n, esc(pretty(bad.n))), v: fmt1(Math.abs(bad.tc)) }));
  // Mejora que más compensa: tu brawler más jugado al que le falta gadget (nivel 7+) o estelar (nivel 9+)
  { const es = L() === "es", tot = sel.length;
    const up = tot >= 15 ? brs.map(x => ({ x, mine: brawlers().find(b => UP(b.name) === UP(x.n)) })).filter(({ x, mine }) => mine && x.a.length / tot >= 0.2 && ((mine.power >= 7 && Array.isArray(mine.gadgets) && !mine.gadgets.length) || (mine.power >= 9 && Array.isArray(mine.starPowers) && !mine.starPowers.length))).sort((a, b) => b.x.a.length - a.x.a.length)[0] : null;
    if (up) { const miss = up.mine.power >= 7 && !up.mine.gadgets.length ? (es ? "gadget" : "a gadget") : (es ? "habilidad estelar" : "a star power"), sh = Math.round(up.x.a.length / tot * 100);
      tips.push(es ? `${brN(up.x.n, esc(pretty(up.x.n)))} es el ${sh} % de tus partidas y no tiene ${miss}: es donde mejor rinden tus monedas.` : `${brN(up.x.n, esc(pretty(up.x.n)))} is ${sh}% of your games and has no ${miss}: that's where your coins pay off most.`); } }
  if (best && best.tc > 0) tips.push(t("tipGoodBrawler", { b: brN(best.n, esc(pretty(best.n))), v: sign1(best.tc) }));
  const hb = blocks.filter(x => x.a.length >= 5).sort((a, b) => b.wr - a.wr)[0];
  if (hb) tips.push(t("tipHour", { h: hb.h, p: hb.wr }));
  if (s.top4 != null) tips.push(t("tipTop4", { p: s.top4 }));
  // por mapa
  const maps5 = [...group(sel, b => b.ev?.map)].filter(([, a]) => a.length >= 4).map(([m, a]) => ({ m, a, id: a[0].ev?.id, wr: winPct(a) })).sort((x, y) => y.wr - x.wr);
  if (maps5.length > 1) { const bm = maps5[0], wm = maps5[maps5.length - 1]; tips.push(t("tipMapBest", { m: `<a class="blink" href="#map-${esc(bm.id)}">${esc(mapNm(bm.m))}</a>`, p: bm.wr, n: bm.a.length })); if (wm.wr < 45) tips.push(t("tipMapWorst", { m: `<a class="blink" href="#map-${esc(wm.id)}">${esc(mapNm(wm.m))}</a>`, p: wm.wr, n: wm.a.length })); }
  // racha negativa: ¿cómo juegas después de perder 2 seguidas?
  const chrono = [...sel].sort((a, b) => parseBT(a.t) - parseBT(b.t));
  let afterL = [], prevL = 0;
  for (const b of chrono) { if (prevL >= 2) afterL.push(b); prevL = isWin(b) ? 0 : prevL + 1; }
  if (afterL.length >= 6) { const wa = winPct(afterL); if (wa < s.wr - 8) tips.push(t("tipTilt", { a: wa, p: s.wr })); }
  // brawlers sin nivel máximo que usas mucho
  const lowP = brs.filter(x => x.a.length >= 5).map(x => ({ x, b: brawlers().find(y => y.name === x.n) })).filter(z => z.b && z.b.power < 11).sort((a, b) => b.x.a.length - a.x.a.length)[0];
  if (lowP) tips.push(t("tipLowPower", { b: brN(lowP.b, esc(lowP.b.nice)), p: lowP.b.power }));
  // sesiones largas
  const sess = []; let curS = [];
  for (const b of chrono) { if (curS.length && parseBT(b.t) - parseBT(curS[curS.length - 1].t) > 30 * 60e3) { sess.push(curS); curS = []; } curS.push(b); }
  if (curS.length) sess.push(curS);
  const longS = sess.filter(x => x.length >= 16);
  if (longS.length >= 2) { const first = longS.flatMap(x => x.slice(0, 8)), last = longS.flatMap(x => x.slice(-8)); const a = winPct(first), z = winPct(last); if (a - z >= 8) tips.push(t("tipFatigue", { a, z })); }
  // compara con la semana anterior
  if (settings.period !== "all") { const nP = +settings.period || 7, to = new Date(); to.setHours(0, 0, 0, 0); to.setDate(to.getDate() - (nP - 1)); const fr = new Date(to); fr.setDate(fr.getDate() - nP); const prevP = all.filter(b => { const d = parseBT(b.t); return d >= fr && d < to; }); if (prevP.length >= 10) { const dW = s.wr - winPct(prevP); if (Math.abs(dW) >= 4) tips.push(t(dW > 0 ? "tipBetter" : "tipWorse", { d: Math.abs(dW), n: nP })); } }
  // modo con poca muestra pero buen resultado
  const hidden = modes.filter(x => x.a.length >= 3 && x.a.length < 8 && x.wr >= 70)[0];
  if (hidden) tips.push(t("tipHiddenMode", { m: esc(modeName(hidden.m)), p: hidden.wr, n: hidden.a.length }));
  // comparar
  const seen = new Set([P.tag]), pool = [];
  const addP = (tag, name) => { if (!tag || seen.has(tag)) return; seen.add(tag); pool.push({ tag, name: clean(name) }); };
  if (viewTag && settings.player) addP(settings.player, t("myProfile") + " · " + favName(settings.player));
  for (const p of meta?.players || []) addP(p.tag, p.name);
  for (const tag of favs()) addP(tag, "★ " + favName(tag));
  if (!("proSum" in D)) need("proSum", "data/pros/summary.json", null);
  if (cmpTag && !pool.some(p => p.tag === cmpTag)) cmpTag = null;
  if (!cmpTag && pool.length) cmpTag = pool[0].tag;
  let cmp = `<p class="muted">${t("compareNone")}</p>`;
  if (cmpTag) {
    const o = others[cmpTag];
    if (!o) { loadOther(cmpTag); cmp = `<p class="muted">${t("loading")}</p>`; }
    else {
      const mineP = sel, theirP = inPeriod(o.battles), both = [...mineP, ...theirP];
      const f = settings.cmpF || {};
      const opts = (arr, key) => [...new Set(arr.map(key).filter(Boolean))].sort();
      const brOpts = opts(both, x => x.br?.name), moOpts = opts(both, modeOf), mpOpts = opts(both.filter(x => !f.mode || modeOf(x) === f.mode), x => x.ev?.map);
      const pass = x => (!f.br || x.br?.name === f.br) && (!f.mode || modeOf(x) === f.mode) && (!f.map || x.ev?.map === f.map);
      const A = mineP.filter(pass), B = theirP.filter(pass);
      const s1 = summary(A), s2 = summary(B);
      const row = (lbl, a, b, hi = true, fm = x => x) => { const w = typeof a === "number" && typeof b === "number" ? (hi ? a > b : a < b) ? 1 : a === b ? 0 : 2 : 0; return `<tr><td>${lbl}</td><td class="n ${w === 1 ? "win" : ""}">${a == null ? "—" : fm(a)}</td><td class="n ${w === 2 ? "win" : ""}">${b == null ? "—" : fm(b)}</td></tr>`; };
      const sel2 = (id, all, cur, lbl, fmtO) => `<label class="fsel"><span>${lbl}</span><select id="${id}"><option value="">${t("allOpt")}</option>${all.map(v => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(fmtO(v))}</option>`).join("")}</select></label>`;
      const byKey = (arr, key) => { const m = new Map(); for (const x of arr) { const k = key(x); if (!k) continue; const e = m.get(k) || { n: 0, w: 0, tc: 0 }; e.n++; e.w += isWin(x) ? 1 : 0; e.tc += x.tc || 0; m.set(k, e); } return m; };
      const dim = !f.br ? "br" : !f.mode ? "mode" : "map";
      const keyF = dim === "br" ? x => x.br?.name : dim === "mode" ? modeOf : x => x.ev?.map;
      const ma = byKey(A, keyF), mb = byKey(B, keyF);
      const keys = [...new Set([...ma.keys(), ...mb.keys()])].sort((x, y) => ((mb.get(y)?.n || 0) + (ma.get(y)?.n || 0)) - ((mb.get(x)?.n || 0) + (ma.get(x)?.n || 0))).slice(0, 12);
      const cell = e => e ? `${Math.round(e.w / e.n * 100)} % <small class="muted">· ${e.n}</small>` : "—";
      const lab = k => dim === "br" ? brLink({ id: brId({ name: k }) }, `<span class="cell-i">${brImg({ name: k }, 22)}${esc(pretty(k))}</span>`) : dim === "mode" ? `<span class="cell-i">${modeIcon(k, 20)}${esc(modeName(k))}</span>` : esc(k);
      cmp = `<div class="fbar"><label class="fsel"><span>${t("compare")}</span><select id="cmpSel">${pool.map(p => `<option value="${esc(p.tag)}" ${p.tag === cmpTag ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
        ${sel2("cmpBr", brOpts, f.br, t("brawler"), pretty)}${sel2("cmpMode", moOpts, f.mode, t("modeL"), modeName)}${sel2("cmpMap", mpOpts, f.map, t("mapL"), x => x)}
        ${f.br || f.mode || f.map ? `<button id="cmpClear" class="chip">${t("clearF")}</button>` : ""}</div>
      <div class="cols" style="margin-top:12px"><div class="scroll"><table class="tbl cmp"><thead><tr><th>${t("metric")}</th><th class="n">${t("you")}</th><th class="n">${esc(o.name)}</th></tr></thead><tbody>
      ${row(t("gamesN"), s1.n, s2.n, true, fmt)}
      ${row(t("winRate"), A.length ? s1.wr : null, B.length ? s2.wr : null, true, x => x + " %")}
      ${row(t("avgTc"), A.length ? +s1.tc.toFixed(1) : null, B.length ? +s2.tc.toFixed(1) : null, true, sign1)}
      ${row(t("gamesPerDay"), +s1.perDay.toFixed(1), +s2.perDay.toFixed(1), true, fmt1)}
      ${row(t("top4"), s1.top4, s2.top4, true, x => x + " %")}
      ${!f.mode ? `<tr><td>${t("favMode")}</td><td class="n">${esc(s1.mode ? modeName(s1.mode) : "—")}</td><td class="n">${esc(s2.mode ? modeName(s2.mode) : "—")}</td></tr>` : ""}
      ${!f.br ? `<tr><td>${t("mostPlayed")}</td><td class="n">${s1.br ? brN(s1.br, esc(pretty(s1.br))) : "—"}</td><td class="n">${s2.br ? brN(s2.br, esc(pretty(s2.br))) : "—"}</td></tr>` : ""}
      </tbody></table></div>
      <div class="scroll"><table class="tbl cmp"><thead><tr><th>${t("by_" + dim)}</th><th class="n">${t("you")}</th><th class="n">${esc(o.name)}</th></tr></thead><tbody>
      ${keys.map(k => `<tr><td>${lab(k)}</td><td class="n">${cell(ma.get(k))}</td><td class="n">${cell(mb.get(k))}</td></tr>`).join("") || `<tr><td colspan="3" class="muted">${t("noBattles")}</td></tr>`}
      </tbody></table></div></div>`;
    }
  }
  const fewN = battles.length, fewOn = settings.follow === cur();
  const few = fewN < 60 && ownUntracked() ? `<p class="note">${t("fewGames", { n: fewN })} ${fewOn ? t("fewGamesOn") : window.FOLLOW_OK ? t("fewGamesCta") + ` <button class="chip" id="followOn">${t("followOn")}</button>` : ""}</p>` : "";
  return head + few + botRow + `
  <div class="stats">
    <div class="st hl"><b>${s.wr} %</b><span>${t("winRate")}</span></div>
    <div class="st"><b class="${s.tc > 0 ? "up" : s.tc < 0 ? "down" : ""}">${sign1(s.tc)}</b><span>${t("avgTc")}</span></div>
    <div class="st"><b>${fmt(s.n)}</b><span>${t("gamesN")}</span></div>
    <div class="st"><b style="font-size:clamp(20px,2.6vw,28px)">${best ? brN(best.n, esc(pretty(best.n))) : "—"}</b><span>${t("bestBrawler")}</span></div>
  </div>
  <div class="box" style="margin-bottom:20px"><h3>${t("tips")}</h3>${tips.length ? `<ul class="tips">${tips.map(x => `<li>${x}</li>`).join("")}</ul>` : `<p class="muted">${t("noTips")}</p>`}</div>
  <div class="cols">
    <div class="box"><h3>${t("byMode")}</h3>${modes.map(x => hbar(modeName(x.m), x.wr, x.wr + " %", x.a.length)).join("") || `<p class="muted">—</p>`}<p class="muted small">${t("minGames")}</p></div>
    <div class="box"><h3>${t("byHour")}</h3>${blocks.filter(x => x.a.length).map(x => hbar(x.h, x.wr, x.wr + " %", x.a.length)).join("")}</div>
  </div>
  <div class="box" style="margin-top:20px"><h3>${t("byBrawler")}</h3>
    <table class="tbl stack"><thead><tr><th>${t("brawler")}</th><th class="n">${t("gamesN")}</th><th class="n">${t("wl")}</th><th class="n">${t("winRate")}</th><th class="n">${t("avgTc")}</th><th class="n">${t("net")}</th></tr></thead><tbody>
    ${brs.map(x => { const w = x.a.filter(isWin).length; return `<tr><td>${brLink({ id: x.a[0]?.br?.id || brId({ name: x.n }) }, `<span class="cell-i">${brImg({ name: x.n, id: x.a[0]?.br?.id }, 26)}${esc(pretty(x.n))}</span>`)}</td><td class="n">${x.a.length}</td><td class="n">${w}–${x.a.length - w}</td><td class="n">${x.wr} %</td><td class="n ${x.tc > 0 ? "up" : x.tc < 0 ? "down" : ""}">${sign1(x.tc)}</td><td class="n ${x.net > 0 ? "up" : x.net < 0 ? "down" : ""}">${sign(x.net)}</td></tr>`; }).join("")}
    </tbody></table></div>
  <div class="cols" style="margin-top:20px">
    <div class="box"><h3>${t("sdPlaces")}</h3>${soloR.length ? `<p class="muted small">${t("solo")} · ${soloR.length} ${t("gamesN")}</p>` + places(soloR, 10) : ""}${duoR.length ? `<p class="muted small" style="margin-top:14px">${t("duo")} · ${duoR.length} ${t("gamesN")}</p>` + places(duoR, 5) : ""}${!soloR.length && !duoR.length ? `<p class="muted">—</p>` : ""}</div>
    </div>
  </div>
  ${rivalsBox(sel)}
  ${favs().length ? `<div class="box" style="margin-top:20px"><h3>${t("compareTitle")}</h3>${cmp}</div>` : ""}`;
}
async function loadOther(tag) {
  const id = encodeURIComponent(tag.replace("#", "")), dir = "data/" + id + "/";
  if (!(meta?.players || []).some(p => p.tag === tag)) { try { const pr = await getJSON("data/pros/" + id + ".json"); others[tag] = { name: clean(pr.name), battles: pr.battles || [] }; if (route() === "analisis") render(); return; } catch {} }
  try { const [p, b] = await Promise.all([getJSON(dir + "player.json"), getJSON(dir + "battles.json").catch(() => [])]); others[tag] = { name: p.name, battles: b }; }
  catch { try { const pr = await getJSON("data/pros/" + id + ".json"); others[tag] = { name: clean(pr.name), battles: pr.battles || [] }; } catch { try { const L = await fetchLive(id); others[tag] = { name: clean(L.P.name), battles: L.battles }; } catch { others[tag] = { name: tag, battles: [] }; } } }
  if (route() === "analisis") render();
}

// ───────── datos extra (se cargan solo al abrir su pestaña) ─────────
const D = {};
async function need(key, path, fallback, loader) {
  if (key in D) return D[key];
  D[key] = undefined;
  try { D[key] = loader ? await loader() : await getJSON(path); } catch { D[key] = fallback; }
  if ((key === "proSum" || key === "stats") && D[key]) { D[key + "Raw"] = D[key]; D[key] = typeView(D[key]); }
  render();
  return D[key];
}
const PTYPES = ["trophy", "ranked", "all"];
const ptype = () => PTYPES.includes(settings.ptype) ? settings.ptype : "trophy";
function typeView(x) { const ty = ptype(); if (!x || ty === "all" || !x.split?.[ty]) return x; return { ...x, ...x.split[ty], split: x.split }; }
function setPtype(ty) { settings.ptype = ty; saveSettings(); for (const k of ["proSum", "stats"]) if (D[k + "Raw"]) D[k] = typeView(D[k + "Raw"]); render(); }
const ptypeSeg = () => `<div class="seg ptype" role="group" aria-label="${t("ptypeLbl")}">${PTYPES.map(k => `<button class="chip" data-ptype="${k}" aria-pressed="${ptype() === k}">${t("pt_" + k)}</button>`).join("")}</div>`;
const ptypeNote = () => `<p class="muted small">${t("ptn_" + ptype())}</p>`;
const got = (key, path, fallback, loader) => { if (!(key in D)) { need(key, path, fallback, loader); return undefined; } return D[key]; };
const profileUrl = tag => location.pathname + "?tag=" + encodeURIComponent(tag) + "#hoy";
const favs = () => settings.follow || [];
const favName = tag => settings.favNames?.[tag] || (D.proSum?.pros || []).find(p => p.tag === tag)?.name || (meta?.players || []).find(p => p.tag === tag)?.name || tag;
const favBtn = (tag, name, big = false) => { const on = favs().includes(tag); return `<button class="star${on ? " on" : ""}${big ? " big" : ""}" data-fol="${esc(tag)}" data-fname="${esc(clean(name))}" aria-pressed="${on}" aria-label="${t(on ? "unfav" : "fav")}" title="${t(on ? "unfav" : "fav")}">${on ? "★" : "☆"}${big ? " " + t(on ? "inFavs" : "fav") : ""}</button>`; };
const nameBtn = (tag, name) => `<a class="lnk" href="${esc(profileUrl(tag))}" target="_blank" rel="noopener" title="${esc(t("openNewTab"))}">${esc(clean(name))} <span aria-hidden="true">↗</span></a>`;
const loadingBox = () => `<div class="empty">${t("loading")}</div>`;
const ROLES = { president: "rPres", vicePresident: "rVice", senior: "rSenior", member: "rMember" };

// ───────── vista: club ─────────
let selClub = null;
function clubTop() {
  const cc = meta?.country || "ES", scope = settings.clubScope || "local";
  const list = scope === "global" ? got("rkCG", "data/rankings/clubs-global.json", []) : got("rkCL", "data/rankings/clubs-" + cc + ".json", []);
  if (list === undefined) return loadingBox();
  const n = settings.clubTopN || 10;
  return `<div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("topClubs")}</h3>
    <div class="seg"><button class="chip" data-cscope="local" aria-pressed="${scope !== "global"}">${esc(t("country", { c: cc }))}</button><button class="chip" data-cscope="global" aria-pressed="${scope === "global"}">${t("global")}</button></div></div>
    ${list.length ? `<table class="tbl"><tbody>${list.slice(0, n).map(c => `<tr class="${c.tag === P.club?.tag ? "me" : ""}"><td>${c.rank}</td><td>${clubLink(c, `<span class="cell-i">${clubBadge(c.badge, 28)}<b>${esc(clean(c.name))}</b></span>`)}</td><td class="n">${fmt(c.trophies)}</td><td class="n muted">${c.members ?? ""}/30</td></tr>`).join("")}</tbody></table>
    <div class="morebar">${list.length > n ? `<button data-ctopn="${n + 20}">${t("seeMore", { n: Math.min(20, list.length - n) })}</button>` : ""}${n > 10 ? `<button data-ctopn="10">${t("seeLess")}</button>` : ""}</div>` : `<p class="muted">${t("clubsSoon")}</p>`}
  </div>`;
}
const clubLink = (c, inner) => c?.tag ? `<a class="blink" href="#club-${esc(String(c.tag).replace("#", ""))}">${inner}</a>` : inner;
function vClub() {
  if (selClubOf) { const k = "clubof:" + selClubOf; if (!D[k]) { D[k] = "busy"; resolveClubOf(selClubOf); } return `<a class="back" href="#club">← ${t("myClub")}</a>` + (D[k] === "none" ? `<div class="empty">${API() ? t("clubOfNone") : t("clickNeedsApi")}</div>` : loadingBox()); }
  const ct = selClub ? "#" + selClub : P.club?.tag;
  if (!ct) return `<h2>${t("tabs.club")}</h2><div class="empty">${t("noClub")}</div>${clubTop()}`;
  const id = ct.replace("#", ""), own = ct === P.club?.tag;
  const c = got("club:" + id, null, null, async () => { try { return await getJSON("data/clubs/" + encodeURIComponent(id) + ".json"); } catch { if (API()) return slimApiClub(await apiGet("clubs/" + id)); throw 0; } });
  const h = got("clubH:" + id, "data/clubs/" + encodeURIComponent(id) + "-history.json", { days: {} });
  if (c === undefined || h === undefined) return `<h2>${t("tabs.club")}</h2>` + loadingBox();
  if (!c) return `${selClub ? `<a class="back" href="#club">← ${t("myClub")}</a>` : ""}<h2>${t("tabs.club")}</h2><div class="empty">${API() ? t("clubSoon") : t("clickNeedsApi")}</div>${clubTop()}`;
  const days = Object.keys(h.days || {}).sort(), today = localKey(new Date());
  const prev = days.filter(d => d < today).pop(), week = days[Math.max(0, days.length - 8)];
  const dl = (m, d) => d && h.days[d]?.m?.[m.tag] != null ? m.trophies - h.days[d].m[m.tag] : null;
  const ms = [...c.members].sort((a, b) => b.trophies - a.trophies).map((m, i) => ({ ...m, pos: i + 1, dd: dl(m, prev), dw: dl(m, week !== today ? week : null) }));
  const sortK = settings.clubSort || "tr";
  const ord = ["president", "vicePresident", "senior", "member"];
  const shown = [...ms].sort((a, b) => sortK === "today" ? (b.dd ?? -1e9) - (a.dd ?? -1e9) : sortK === "week" ? (b.dw ?? -1e9) - (a.dw ?? -1e9) : sortK === "role" ? ord.indexOf(a.role) - ord.indexOf(b.role) || a.pos - b.pos : a.pos - b.pos);
  const me = ms.find(m => m.tag === P.tag);
  const avgT = Math.round(ms.reduce((x, m) => x + m.trophies, 0) / Math.max(1, ms.length));
  const topToday = ms.filter(m => m.dd > 0).sort((a, b) => b.dd - a.dd)[0];
  const dcell = v => v == null ? "" : `<span class="${v > 0 ? "up" : v < 0 ? "down" : ""}">${sign(v)}</span>`;
  const roleShort = { president: "★", vicePresident: "VP", senior: "V" };
  return `${selClub ? `<a class="back" href="#club">← ${t("myClub")}</a>` : ""}<h2 class="ch">${clubBadge(c.badge, 52)}<span>${esc(clean(c.name))}</span></h2>
  ${c.description ? `<p class="sub">${esc(clean(c.description))}</p>` : ""}
  <div class="clubgrid">
    <div class="cg-main">
      <div class="stats">
        <div class="st hl"><b>${fmt(c.trophies)}</b><span>${t("clubTrophies")}</span></div>
        <div class="st"><b>${ms.length}/30</b><span>${t("members")}</span></div>
        <div class="st"><b>${me ? me.pos + "º" : fmt(c.requiredTrophies || 0)}</b><span>${me ? t("yourPos") : t("requiredT")}</span></div>
        <div class="st"><b>${fmt(avgT)}</b><span>${t("avgMember")}</span></div>
      </div>
      ${topToday ? `<p class="okmsg">${t("clubTopToday", { n: esc(clean(topToday.name)), v: sign(topToday.dd) })}</p>` : ""}
      ${own || (meta?.players || []).some(p => p.club === ct) ? clubWeek(c, id) : `<p class="muted small">${t("clubWeekOnlyOwn")}</p>`}
      ${clubTop()}
    </div>
    <aside class="box cg-side"><div class="row"><h3 style="margin:0">${t("members")}</h3>
      <select id="clubSort" aria-label="${t("sort")}">${[["tr", "sTrophies"], ["today", "sToday"], ["week", "sWeek"], ["role", "sRole"]].map(([v, l]) => `<option value="${v}" ${v === sortK ? "selected" : ""}>${t(l)}</option>`).join("")}</select></div>
      <ol class="mlist">${shown.map(m => `<li class="${m.tag === P.tag ? "me" : ""}"><span class="mp">${m.pos}</span><span class="mi">${pIcon(m.icon, 30)}</span><span class="mn">${nameBtn(m.tag, m.name)}<small class="muted">${t(ROLES[m.role] || "rMember")}${roleShort[m.role] ? "" : ""}</small></span><span class="mt"><b>${fmt(m.trophies)}</b><small>${dcell(sortK === "week" ? m.dw : m.dd)}</small></span>${m.tag !== settings.player ? favBtn(m.tag, m.name) : "<span></span>"}</li>`).join("")}</ol>
      <p class="muted small">${t("clubNote")}${c.requiredTrophies ? " · " + t("required", { n: fmt(c.requiredTrophies) }) : ""}</p>
    </aside>
  </div>`;
}

// ───────── vista: colección ─────────
const DEFAULT_COLL = [["skins", 0, 0], ["pins", 0, 0], ["icons", 0, 0], ["sprays", 0, 0], ["titles", 0, 0]].map(([id, have, total]) => ({ id, have, total }));
function vColeccion() {
  const cat = got("cat", "data/brawlers.json", []);
  if (cat === undefined) return `<h2>${t("tabs.coleccion")}</h2>` + loadingBox();
  const mine = brawlers(), byIdC = new Map(cat.map(b => [b.id, b]));
  const sum = (arr, f) => arr.reduce((x, b) => x + (f(b) || 0), 0);
  const hasItems = mine.some(b => Array.isArray(b.gadgets));
  const hcKnown = cat.some(b => Array.isArray(b.hyperCharges)) || mine.some(b => Array.isArray(b.hyperCharges));
  const rows = [
    ["cBrawlers", mine.length, cat.length || null],
    ["cPower11", mine.filter(b => b.power >= 11).length, mine.length],
    ["cSkin", mine.filter(b => b.trophies >= 750).length, cat.length || mine.length],
    ["cP1", mine.filter(b => b.trophies >= 1000).length, cat.length || mine.length],
    ["cP2", mine.filter(b => b.trophies >= 2000).length, cat.length || mine.length]
  ];
  if (hasItems) {
    rows.push(["cGadgets", sum(mine, b => b.gadgets?.length), sum(cat, b => b.gadgets?.length) || null]);
    rows.push(["cStar", sum(mine, b => b.starPowers?.length), sum(cat, b => b.starPowers?.length) || null]);
    if (hcKnown) rows.push(["cHyper", sum(mine, b => b.hyperCharges?.length), sum(cat, b => b.hyperCharges?.length) || null]);
    rows.push(["cGears", sum(mine, b => b.gears?.length), null]);
    if (mine.some(b => b.buffies)) { rows.push(["cBufG", mine.filter(b => b.buffies?.g).length, mine.length]); rows.push(["cBufS", mine.filter(b => b.buffies?.s).length, mine.length]); rows.push(["cBufH", mine.filter(b => b.buffies?.h).length, mine.length]); }
  }
  const ownedIds = new Set(mine.map(b => b.id));
  if (!("info" in D)) need("info", "data/brawlers-info.json", []);
  const WKc = got("wiki", "data/wiki.json", { b: {} }) || { b: {} };
  const rarOf = b => { const r = String(infoOf(b.id)?.rarity?.name || WKc.b?.[String(b.name).toUpperCase()]?.stats?.Rarity || ""); return RAR_ORDER.find(x => x.toLowerCase() === r.toLowerCase()) || (/ultra/i.test(r) ? "Ultra Legendary" : null); };
  const missingB = cat.filter(b => !ownedIds.has(b.id)).map(b => ({ ...b, r: rarOf(b) }));
  const missing = cat.filter(b => !ownedIds.has(b.id)).sort((a, b) => pretty(a.name).localeCompare(pretty(b.name))).map(b => brLink(b, esc(pretty(b.name))));
  const pb = (have, total) => total ? Math.round(have / total * 100) : null;
  const inc = mine.map(b => { const c = byIdC.get(b.id) || {}; return { b, g: b.gadgets?.length ?? 0, gT: c.gadgets?.length ?? 2, s: b.starPowers?.length ?? 0, sT: c.starPowers?.length ?? 2, h: b.hyperCharges?.length ?? 0, hT: c.hyperCharges?.length ?? (hcKnown ? 1 : 0), gr: b.gears?.length ?? 0 }; })
    .map(x => ({ ...x, miss: Math.max(0, x.gT - x.g) + Math.max(0, x.sT - x.s) + Math.max(0, x.hT - x.h) + (x.b.power < 11 ? 1 : 0) }))
    .filter(x => settings.collAll || x.miss > 0);
  const cs = settings.collSort || { k: "miss", d: -1 };
  const ckey = { miss: x => x.miss, name: x => x.b.nice, power: x => x.b.power, g: x => x.g - x.gT, s: x => x.s - x.sT, h: x => x.h - x.hT, gr: x => x.gr, tr: x => x.b.trophies, buf: x => ["g", "s", "h"].filter(k => x.b.buffies?.[k]).length };
  inc.sort((a, b) => { const fa = ckey[cs.k] || ckey.miss, va = fa(a), vb = fa(b); return (typeof va === "string" ? va.localeCompare(vb) : va - vb) * cs.d || a.b.nice.localeCompare(b.b.nice); });
  const th = (k, lbl, n = true) => `<th class="${n ? "n " : ""}sortable" aria-sort="${cs.k === k ? (cs.d > 0 ? "ascending" : "descending") : "none"}"><button data-csort="${k}">${lbl}${cs.k === k ? (cs.d > 0 ? " ▲" : " ▼") : ""}</button></th>`;
  const coll = my.coll || DEFAULT_COLL;
  const tick = (a, b) => `<span class="${a >= b ? "up" : ""}">${a}/${b}</span>`;
  return `<h2>${t("tabs.coleccion")}</h2>
  <div class="cols">
    <div class="box"><h3>${t("progress")}</h3>
      ${rows.map(([k, have, total]) => { const p = pb(have, total); return `<div class="hb"><span class="l">${t(k)}</span><div class="bar"><i class="${p == null ? "mid" : p >= 80 ? "hi" : p >= 40 ? "mid" : "lo"}" style="width:${p ?? 100}%"></i></div><span class="v">${fmt(have)}${total ? `<small> / ${fmt(total)} · ${p} %</small>` : ""}</span></div>`; }).join("")}
      ${!hasItems ? `<p class="muted small">${t("itemsSoon")}</p>` : ""}
    </div>
    <div class="box"><h3>${L() === "es" ? `Brawlers que te faltan (${missingB.length})` : `Brawlers you're missing (${missingB.length})`}</h3>
      ${missingB.length ? `<p class="muted small" style="margin-top:-4px">${L() === "es" ? "Se consiguen con <b>créditos</b> en <b>Brawler Blast</b> (en la colección de brawlers del juego), que sustituyó a Starr Road en 2026. Los créditos llenan la siguiente rareza en un orden fijo; al abrirlo, el brawler sale de entre los que te faltan de esa rareza y a veces puedes elegir." : "Unlocked with <b>Credits</b> in <b>Brawler Blast</b> (in the game's Brawler Collection), which replaced Starr Road in 2026. Credits fill the next rarity in a fixed order; when it opens, the brawler comes from the ones you're missing of that rarity, and sometimes you get to choose."}</p>
      ${RAR_ORDER.filter(r => missingB.some(x => x.r === r)).map(r => `<div class="mrar"><div class="row"><b>${esc(rarName(r))}</b><span class="muted small">${RAR_COST[r] ? fmt(RAR_COST[r]) + (L() === "es" ? " créditos" : " credits") : ""}</span></div><div class="duels">${missingB.filter(x => x.r === r).map(x => `<a class="duel" href="#brawler-${x.id}" title="${esc(pretty(x.name))}">${brImg(x, 40)}<small>${esc(pretty(x.name))}</small></a>`).join("")}</div></div>`).join("")}
      ${missingB.some(x => !x.r) ? `<div class="mrar"><b>${L() === "es" ? "Otros" : "Other"}</b><div class="duels">${missingB.filter(x => !x.r).map(x => `<a class="duel" href="#brawler-${x.id}">${brImg(x, 40)}<small>${esc(pretty(x.name))}</small></a>`).join("")}</div></div>` : ""}
      <p class="muted small" style="margin-top:10px">${L() === "es" ? "Costes oficiales de las notas de versión de agosto de 2026." : "Official costs from the August 2026 release notes."}</p>` : `<p class="okmsg">${t("allBrawlers")}</p>`}
    </div>
  </div>
  ${hasItems ? `<div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("pending")}</h3><button class="chip" id="collAll" aria-pressed="${!!settings.collAll}">${t("showAll")}</button></div>
    <p class="muted small">${t("sortHint")}</p><table class="tbl stack"><thead><tr>${th("name", t("brawler"), false)}${th("tr", t("trophies"))}${th("power", t("power"))}${th("g", t("gadgetsS"))}${th("s", t("starS"))}${hcKnown ? th("h", t("hyperS")) : ""}${th("gr", t("gearsS"))}${mine.some(b => b.buffies) ? th("buf", t("buffiesS")) : ""}${th("miss", t("missingS"))}</tr></thead><tbody>
    ${inc.slice(0, settings.collMore ? 200 : 15).map(x => `<tr><td>${brLink(x.b, `<span class="cell-i">${brImg(x.b, 26)}<b>${esc(x.b.nice)}</b></span>`)}</td><td class="n">${fmt(x.b.trophies)}</td><td class="n">${tick(x.b.power, 11)}</td><td class="n">${tick(x.g, x.gT)}</td><td class="n">${tick(x.s, x.sT)}</td>${hcKnown ? `<td class="n">${tick(x.h, x.hT)}</td>` : ""}<td class="n">${x.gr}</td>${x.b.buffies ? `<td class="n">${["g", "s", "h"].map(k => x.b.buffies[k] ? `<span class="up">${k.toUpperCase()}</span>` : `<span class="muted">·</span>`).join(" ")}</td>` : ""}<td class="n"><b>${x.miss}</b></td></tr>`).join("") || `<tr><td colspan="9">${t("allDone")}</td></tr>`}
    </tbody></table>${inc.length > 15 ? `<button class="chip" id="collMore" style="margin-top:10px">${settings.collMore ? (L() === "es" ? "Ver menos" : "Show less") : (L() === "es" ? `Ver los ${inc.length}` : `Show all ${inc.length}`)}</button>` : ""}</div>` : ""}`;
}
const RAR_ORDER = ["Rare", "Super Rare", "Epic", "Mythic", "Legendary", "Ultra Legendary"];
const RAR_COST = { "Rare": 160, "Super Rare": 430, "Epic": 925, "Mythic": 1900, "Legendary": 3800, "Ultra Legendary": 5500 };
const rarName = r => L() === "es" ? ({ "Rare": "Especial", "Super Rare": "Superespecial", "Epic": "Épico", "Mythic": "Mítico", "Legendary": "Legendario", "Ultra Legendary": "Ultralegendario" }[r] || r) : r;

// ───────── vista: pros ─────────
function vPros() {
  const cc = meta?.country || "ES";
  const glob = got("rkG", "data/rankings/global.json", []), loc2 = got("rkL", "data/rankings/" + cc + ".json", []), sum = got("proSum", "data/pros/summary.json", null);
  if (glob === undefined || loc2 === undefined || sum === undefined) return `<h2>${t("tabs.pros")}</h2>` + loadingBox();
  if (!glob.length && !sum) return `<h2>${t("tabs.pros")}</h2><div class="empty">${t("prosSoon")}</div>`;
  const fol = settings.follow || [];
  const scope = settings.rkScope || "global", list = scope === "local" ? loc2 : glob;
  const q = (settings.proQ || "").toLowerCase();
  const res = (q ? [...glob, ...loc2].filter((p, i, a) => a.findIndex(x => x.tag === p.tag) === i && p.name.toLowerCase().includes(q)) : list).slice(0, q ? 50 : 50);
  const sumBy = new Map((sum?.pros || []).map(p => [p.tag, p]));
  const findP = tag => sumBy.get(tag) || glob.find(p => p.tag === tag) || loc2.find(p => p.tag === tag);
  const star = p => favBtn(p.tag, p.name);
  const picks = sum?.picks || [];
  const mx = Math.max(1, ...picks.map(x => x.n));
  const modeSel = settings.proMode && sum?.byMode?.[settings.proMode] ? settings.proMode : "";
  const pn = settings.proN || 10, pall = modeSel ? sum.byMode[modeSel] : picks, plist = pall.slice(0, pn);
  return `<h2>${t("tabs.pros")}</h2>
  ${streamsBox()}
  <div class="box" style="margin-bottom:20px"><h3>★ ${t("following")}</h3>${fol.length ? `<div class="grid">${fol.map(tag => { const p = findP(tag) || { tag, name: favName(tag) }; const s = sumBy.get(tag); return `<div class="b"><div class="r1"><h3><a class="blink" href="#pro-${esc(String(p.tag).replace("#", ""))}">${esc(clean(p.name))}</a></h3>${star(p)}</div>
      <div class="meta"><span>${p.rank ? "#" + p.rank + " · " : ""}<b>${fmt(p.trophies)}</b> ${t("trophies")}</span><span>${p.club ? clubOfLink({ tag: p.tag, club: p.club, clubTag: s?.clubTag }, esc(clean(p.club))) : ""}</span></div>
      ${s ? `<div class="meta"><span>${t("winRate")}: <b>${s.wr ?? "—"} %</b> · ${s.games} ${t("gamesN")}</span><span>${t("plays")}: <b>${s.fav ? brN(s.fav, esc(pretty(s.fav))) : "—"}</b></span></div>` : `<p class="muted small">${t("noProBattles")}</p>`}
    </div>`; }).join("")}</div>` : `<p class="muted">${t("favEmpty")}</p>`}</div>
  <div class="cols">
    <div class="box"><h3>${t("rankings")}</h3>
      <div class="tools"><input type="search" id="proq" placeholder="${esc(t("searchPro"))}" value="${esc(settings.proQ || "")}">
        ${q ? "" : `<div class="seg"><button class="chip" data-scope="global" aria-pressed="${scope !== "local"}">${t("global")}</button><button class="chip" data-scope="local" aria-pressed="${scope === "local"}">${esc(t("country", { c: cc }))}</button></div>`}</div>
      <table class="tbl"><thead><tr><th>#</th><th>${t("player")}</th><th class="n">${t("trophiesCap")}</th><th></th></tr></thead><tbody>
      ${res.map(p => { const sp = sumBy.get(p.tag); return `<tr><td>${p.rank}</td><td><span class="cell-i">${pIcon(p.icon, 30)}<span><a class="blink" href="#pro-${esc(p.tag.replace("#", ""))}"><b>${esc(clean(p.name))}</b></a> <a class="lnk" href="${esc(profileUrl(p.tag))}" target="_blank" rel="noopener" title="${esc(t("openNewTab"))}" aria-label="${esc(t("openNewTab"))}">↗</a><br><small class="muted">${p.club ? clubOfLink({ tag: p.tag, club: p.club, clubTag: sp?.clubTag }, esc(clean(p.club))) : ""}</small></span></span></td><td class="n">${fmt(p.trophies)}</td><td class="n">${star(p)}</td></tr>`; }).join("") || `<tr><td colspan="4">${t("noMatch")}</td></tr>`}
      </tbody></table>
      <p class="muted small">${t("rankNote")}</p>
    </div>
    <div class="box"><div class="row"><h3 style="margin:0">${t("proPicks")}</h3>${ptypeSeg()}</div>${ptypeNote()}<div class="row" style="margin-top:6px">
      <select id="proMode" aria-label="${t("byMode")}"><option value="">${t("allModes")}</option>${Object.keys(sum?.byMode || {}).map(m => `<option value="${esc(m)}" ${m === modeSel ? "selected" : ""}>${esc(modeName(m))}</option>`).join("")}</select></div>
      ${plist.length ? plist.map(x => { const id = brId(x); return hbar(pretty(x.name), Math.round(x.w / x.n * 100), Math.round(x.w / x.n * 100) + " %", x.n, id ? brLink({ id }, brImg(x, 22)) : brImg(x, 22)); }).join("") : `<p class="muted">—</p>`}
      <div class="morebar">${pall.length > pn ? `<button data-pron="${pn + 10}">${t("seeMore", { n: Math.min(10, pall.length - pn) })}</button>` : ""}${pn > 10 ? `<button data-pron="10">${t("seeLess")}</button>` : ""}</div>
      <p class="muted small">${t("picksNote", { n: sum?.pros?.length || 0 })}</p>
    </div>
  </div>`;
}

// ───────── vista: meta ─────────

// ───────── último parche (automático desde la wiki) y su efecto medido ─────────
function patchBox() {
  const pa = got("patch", "data/patch.json", null), hist = got("stHist", "data/stats-history.json", {});
  const fb = window.CONTENT?.patch;
  if (pa === undefined) return `<div class="box">${loadingBox()}</div>`;
  if (!pa && !fb) return `<div class="box"><h3>${t("patchTitle")}</h3><p class="muted">—</p></div>`;
  const P2 = pa || { date: fb.date, title: fb.name[L()], lang: L(), changes: fb.changes.map(c => ({ br: c.br, k: c.k, items: [c[L()] || c.es] })) };
  const age = P2.date ? Math.round((Date.now() - new Date(P2.date)) / 864e5) : null;
  // efecto: % de victorias en la comunidad antes del parche frente a ahora (ventanas de 7 días)
  const days = Object.keys(hist || {}).sort(), before = P2.date ? days.filter(d => d <= P2.date).pop() : null, after = days[days.length - 1];
  const fullAfter = P2.date && after && (new Date(after) - new Date(P2.date)) / 864e5 >= 7;
  const ty = ptype() === "ranked" ? "r" : ptype() === "trophy" ? "t" : "all";
  const eff = br => { if (!after) return ""; const A = hist[after]?.[ty]?.[br]; if (!A || A[0] < 40) return ""; const nowW = Math.round(A[1] / A[0] * 1000) / 10; const B = before ? hist[before]?.[ty]?.[br] : null; if (B && B[0] >= 40 && fullAfter) { const was = Math.round(B[1] / B[0] * 1000) / 10, d = Math.round((nowW - was) * 10) / 10; return `<span class="eff ${d > 0 ? "up" : d < 0 ? "down" : ""}">${t("effMeasured", { a: was, b: nowW, d: (d > 0 ? "+" : "") + d })}</span>`; } return `<span class="eff">${t("effNow", { b: nowW })}</span>`; };
  const n = settings.patchN || 6;
  const chg = c => `<li class="chg ${c.k}">${brLink({ name: c.br }, brImg({ name: c.br }, 34))}<div><b>${brLink({ name: c.br }, esc(pretty(c.br)))} <span class="tag ${c.k}">${t("k_" + c.k)}</span></b>${eff(c.br)}<ul class="chgi">${c.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${c.why ? `<small class="muted">${esc(c.why)}</small>` : ""}</div></li>`;
  return `<div class="box"><h3>${t("patchTitle")}</h3>
    <p class="muted small">${esc(P2.title || "")}${P2.date ? ` · ${fmtDate(P2.date)}` : ""}${age != null ? " · " + t("patchDays", { n: age }) : ""}${pa ? ` · <a href="${esc(pa.url)}" target="_blank" rel="noopener">${t("patchSrc")} ↗</a>` : ""}</p>
    ${pa && L() === "es" && pa.lang === "en" ? `<p class="note small" style="margin:6px 0">${t("patchEnNote")}</p>` : ""}
    <ul class="chgl">${P2.changes.slice(0, n).map(chg).join("")}</ul>
    <div class="morebar">${P2.changes.length > n ? `<button data-patchn="${P2.changes.length}">${t("seeMore", { n: P2.changes.length - n })}</button>` : ""}${n > 6 ? `<button data-patchn="6">${t("seeLess")}</button>` : ""}</div>
    <p class="muted small">${pa ? t("patchAuto") : ""} ${fullAfter ? t("effNote") : t("effWait")}</p></div>`;
}

function trends(sum) {
  const h = got("proHist", "data/pros/history.json", null);
  if (!h || !h.days) return null;
  const H = ptype() === "trophy" ? h.daysT : ptype() === "ranked" ? h.daysR : h.days;
  if (!H) return { few: 0 };
  const days = Object.keys(H).sort();
  if (days.length < 4) return { few: days.length };
  const recent = days.slice(-1), before = [days[Math.max(0, days.length - 5)]];
  const agg = ds => { const m = new Map(); let tot = 0; for (const d of ds) for (const [name, [n, w]] of Object.entries(H[d] || {})) { const e = m.get(name) || { n: 0, w: 0 }; e.n += n; e.w += w; tot += n; m.set(name, e); } return { m, tot: tot || 1 }; };
  const A = agg(before), B = agg(recent);
  const names = new Set([...A.m.keys(), ...B.m.keys()]);
  const rows = [...names].map(name => { const a = A.m.get(name) || { n: 0, w: 0 }, b = B.m.get(name) || { n: 0, w: 0 }; return { name, d: (b.n / B.tot - a.n / A.tot) * 100, wrB: b.n ? Math.round(b.w / b.n * 100) : null, n: a.n + b.n }; }).filter(x => x.n >= 15);
  return { up: rows.filter(x => x.d > 0.25).sort((a, b) => b.d - a.d).slice(0, 6), down: rows.filter(x => x.d < -0.25).sort((a, b) => a.d - b.d).slice(0, 6), days: days.length };
}
function vMeta() {
  const sum = got("proSum", "data/pros/summary.json", null), stats = got("stats", "data/stats.json", null);
  if (sum === undefined) return `<h2>${t("tabs.meta")}</h2>` + loadingBox();
  if (!sum || !(sum.picks || []).length) return `<h2>${t("tabs.meta")}</h2><div class="row" style="justify-content:flex-start">${ptypeSeg()}</div><div class="empty">${sum?.split ? t("ptypeEmpty") : t("prosSoon")}</div>`;
  const all = sum.picks;
  const tsrc = settings.tierSrc || (stats?.source === "crawl" ? "com" : "pros"), useCom = tsrc === "com" && (stats?.brawlers || []).length;
  const base = useCom ? stats.brawlers : all, games = base.reduce((a, x) => a + x.n, 0) || 1;
  const mu = base.reduce((a, x) => a + x.w, 0) / games;
  const minN = useCom ? Math.max(30, Math.round(games * 0.002)) : Math.max(4, Math.round(games * 0.006));
  const scored = base.filter(x => x.n >= minN).map(x => ({ ...x, s: (x.w + 10 * mu) / (x.n + 10), share: x.n / games })).sort((a, b) => b.s - a.s);
  const cut = [0.08, 0.28, 0.6].map(f => Math.max(1, Math.round(scored.length * f)));
  const tiers = { S: scored.slice(0, cut[0]), A: scored.slice(cut[0], cut[1]), B: scored.slice(cut[1], cut[2]), C: scored.slice(cut[2]) };
  const chip = x => brLink(x, `<span class="bchip">${brImg(x, 34)}<span><b>${esc(pretty(x.name))}</b><small>${Math.round(x.w / x.n * 100)} % · ${x.n}</small></span></span>`);
  const now = Date.now();
  const active = rotation.filter(r => parseBT(r.start).getTime() <= now && parseBT(r.end).getTime() > now);
  const evRows = active.map(r => {
    const best = (top, k) => (top || []).filter(x => x.n >= k).map(x => ({ ...x, s: (x.w + 10 * 0.5) / (x.n + 10) })).filter(x => x.w / x.n >= 0.45).sort((a, b) => b.s - a.s).slice(0, 4);
    if (useCom) {
      const cm = best(stats.maps?.[r.ev.map]?.top, 30);
      if (cm.length >= 3) return { r, useMap: true, list: cm };
      const cmo = best(stats.modes?.[r.ev.mode]?.top, 30);
      if (cmo.length) return { r, useMap: false, list: cmo };
    }
    const mp = sum.byMap?.[r.ev.map], mpN = mp ? mp.top.reduce((a, x) => a + x.n, 0) : 0;
    const useMap = mp && mpN >= 6, list = best(useMap ? mp.top : sum.byMode?.[r.ev.mode], 3);
    return { r, useMap, list };
  }).sort((a, b) => b.list.length - a.list.length).map(({ r, useMap, list }) => `<tr>
    <td><a class="evmini" href="#map-${esc(r.ev.id)}"><span class="evthumb sm">${mapImg(r.ev.id)}</span><span><b class="bn">${modeIcon(r.ev.mode, 18)}<span>${esc(mapNm(r.ev.map || ""))}</span></b><small class="muted">${esc(modeName(r.ev.mode))} · ${useMap ? t("onMap") : t("onMode")}</small></span></a></td>
    <td><div class="picks">${list.length ? list.map(x => brLink(x, `<span class="pk" title="${esc(pretty(x.name))} · ${Math.round(x.w / x.n * 100)} % · ${x.n}">${brImg(x, 34)}<small>${Math.round(x.w / x.n * 100)}%</small></span>`)).join("") : `<span class="muted small">${t("noPicks")}</span>`}</div></td></tr>`).join("");
  const tr = trends(sum);
  const chg = c => `<li class="chg ${c.k}">${brLink({ name: c.br }, brImg({ name: c.br }, 34))}<div><b>${brLink({ name: c.br }, esc(pretty(c.br)))} <span class="tag ${c.k}">${t("k_" + c.k)}</span></b><small>${esc(c[L()] || c.es)}</small></div></li>`;
  const trow = x => `<li>${brLink({ name: x.name }, `<span class="cell-i">${brImg({ name: x.name }, 26)}${esc(pretty(x.name))}</span>`)}<span class="${x.d > 0 ? "up" : "down"}">${x.d > 0 ? "▲" : "▼"} ${Math.abs(x.d).toFixed(1)} pp</span></li>`;
  const comTop = (stats?.brawlers || []).filter(x => x.n >= Math.max(30, Math.round((stats.games || 0) * 0.01))).map(x => ({ ...x, wr: Math.round(x.w / x.n * 100) })).sort((a, b) => b.wr - a.wr).slice(0, 8);
  return `<h2>${t("tabs.meta")}</h2>
  <p class="sub">${t("metaIntro", { g: fmt(sum.games || games), p: sum.pros?.length || 0, d: sum.days || 7 })}</p>
  <div class="row" style="justify-content:flex-start;gap:12px;margin-bottom:14px">${ptypeSeg()}</div>${ptypeNote()}
  <div class="box" style="margin-bottom:20px"><h3>${t("forEvents")}</h3><p class="muted small" style="margin:-4px 0 8px">${L() === "es" ? "Fuente" : "Source"}: ${useCom ? t("srcCom") : t("srcPros")}</p>
    ${evRows ? `<div class="scroll"><table class="tbl evt"><tbody>${evRows}</tbody></table></div>` : `<p class="muted">${t("noRotation")}</p>`}</div>
  <div class="cols" style="margin-bottom:20px">
    ${patchBox()}
    <div class="box"><h3>${t("trendTitle")}</h3>
      ${tr === undefined ? loadingBox() : !tr ? `<p class="muted">${t("trendSoon")}</p>` : tr.few ? `<p class="muted">${t("trendFew", { n: tr.few })}</p>` : `<div class="trg"><div><h4 class="up">${t("goingUp")}</h4><ul class="trl">${tr.up.map(trow).join("") || `<li class="muted">—</li>`}</ul></div><div><h4 class="down">${t("goingDown")}</h4><ul class="trl">${tr.down.map(trow).join("") || `<li class="muted">—</li>`}</ul></div></div>`}
      <p class="muted small">${t("trendNote")}</p>
      ${comTop.length ? `<h4 style="margin-top:16px">${t("comTop", { n: fmt(stats.games) })}</h4>${comTop.map(x => hbar(pretty(x.name), x.wr, x.wr + " %", x.n, brLink({ name: x.name }, brImg({ name: x.name }, 22)))).join("")}<p class="muted small">${t("comTopNote")}</p>` : ""}
    </div>
  </div>
  <div class="box" style="margin-bottom:20px"><div class="row"><h3 style="margin:0">${t("tierAuto")}</h3><div class="seg"><button class="chip" data-tsrc="com" aria-pressed="${!!useCom}">${t("srcCom2")}</button><button class="chip" data-tsrc="pros" aria-pressed="${!useCom}">${t("srcPros")}</button></div></div>
    ${["S", "A", "B", "C"].map(k => tiers[k].length ? `<div class="tier"><span class="tl t${k}">${k}</span><div class="chips">${tiers[k].map(chip).join("")}</div></div>` : "").join("")}
    <p class="muted small">${useCom ? t("tierComNote", { g: fmt(stats.games), p: fmt(stats.players || 0), n: minN }) : t("tierAutoNote", { n: minN })}</p></div>
`;
}

function dayBarsHtml(dl) {
  // Se empieza en el primer día con partidas (mínimo 7 columnas) para no dejar media gráfica vacía
  const f0 = dl.findIndex(x => x.n), dd = f0 < 0 ? [] : dl.slice(Math.min(f0, dl.length - 7));
  const played = dd.filter(x => x.n), dTot = played.reduce((a, x) => a + x.v, 0);
  const dBest = played.length ? played.reduce((a, x) => x.v > a.v ? x : a) : null, dWorst = played.length ? played.reduce((a, x) => x.v < a.v ? x : a) : null;
  const mxP = Math.max(0, ...dd.map(x => x.v)), mxN = Math.max(0, ...dd.map(x => -x.v)), H = 150;
  const hP = mxP || mxN ? Math.max(mxN ? 0 : H, Math.round(H * mxP / (mxP + mxN))) : H, hN = H - hP;
  const dShort = d => d.toLocaleDateString(L() === "es" ? "es-ES" : "en-GB", { weekday: "short" }).replace(".", "").slice(0, 2);
  return !dd.length ? `<p class="muted">—</p>` : `<p class="small" style="margin:0 0 8px"><b class="${dTot >= 0 ? "pos" : "neg"}">${sign(dTot)}</b> ${L() === "es" ? `en ${played.length} ${played.length === 1 ? "día" : "días"} con partidas` : `over ${played.length} ${played.length === 1 ? "day" : "days"} played`}${played.length > 1 ? ` · ${L() === "es" ? "mejor" : "best"} <b class="pos">${sign(dBest.v)}</b> · ${L() === "es" ? "peor" : "worst"} <b class="${dWorst.v >= 0 ? "pos" : "neg"}">${sign(dWorst.v)}</b>` : ""}</p>
      <div class="tdc">${dd.map(x => `<div class="td${x.n ? "" : " off"}" title="${x.d.getDate()}/${x.d.getMonth() + 1}: ${x.n ? sign(x.v) + " · " + x.n + " " + t("gamesN") : "—"}">
        <div class="tdp" style="height:${hP}px">${x.v > 0 ? `<b class="pos">${sign(x.v)}</b><i style="height:${Math.max(4, x.v / mxP * (hP - 18))}px"></i>` : x.n && x.v === 0 ? `<b>0</b>` : ""}</div>
        <div class="tdz"></div>
        <div class="tdn" style="height:${hN}px">${x.v < 0 ? `<i class="neg" style="height:${Math.max(4, -x.v / mxN * (hN - 18))}px"></i><b class="neg">${sign(x.v)}</b>` : ""}</div>
        <span>${x.d.getDate()}<small>${dShort(x.d)}</small></span></div>`).join("")}</div>
      ${played.length < 3 ? `<p class="muted small" style="margin:8px 0 0">${L() === "es" ? "Con más días jugados verás aquí tu tendencia." : "Play more days to see your trend here."}</p>` : ""}`;
}

const gameRow = b => `<li class="gamerow" data-go="#partida-${encodeURIComponent(b.t)}"><div class="li-i">${b.br ? brLink(b.br, brImg(b.br, 34)) : ""}<div><b>${b.ev?.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(modeName(modeOf(b)))}</a>` : esc(modeName(modeOf(b)))}</b><small class="gl">${[b.br ? `<span>${brLink(b.br, esc(pretty(b.br.name)))}</span>` : "", `<span>${whenTxt(parseBT(b.t))}</span>`, b.ev?.map ? `<span>${b.ev.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(mapNm(b.ev.map))}</a>` : esc(mapNm(b.ev.map))}</span>` : ""].filter(Boolean).join(" · ")}</small>${(() => { const x = [b.rank != null ? `<span>${t("place")} ${b.rank}</span>` : "", b.lo && b.lo[0] != null && b.type === "ranked" ? `<span>${t("lobbyVs", { t: fmt(Math.round(b.lo[0])), p: b.lo[1] ?? "—" })}</span>` : b.lo && b.type === "soloRanked" && b.lo[0] <= 22 ? `<span>${esc(rankName(b.lo[0]))}</span>` : "", b.bot?.[0] ? `<span class="botc" title="${esc(t("botsT"))}">${ui("bot", 14)} ${b.bot[0]}</span>` : ""].filter(Boolean); return x.length ? `<small class="gl">${x.join(" · ")}</small>` : ""; })()}</div></div><span class="pill ${isWin(b) ? "si" : "no"}">${b.tc != null ? sign(b.tc) : isWin(b) ? t("win") : t("loss")}</span><span class="gchev" aria-hidden="true">›</span></li>`;

// ───────── vista: detalle de una partida ─────────
const W_SHOT = S => { const n = v => { const m = String(v || "").split(" · ")[0].replace(/,/g, "").match(/[0-9]+(\.[0-9]+)?/); return m ? parseFloat(m[0]) : null; }; const a = n(S?.Attack); if (!a || /per second|por segundo/i.test(S?.AttackLabel || "")) return null; return { d: a * (n(S.AttackBullets) || 1), h: n(S.Health) }; };
function duelOf(a, b) { const W = got("wiki", "data/wiki.json", { b: {} }) || { b: {} }; const A = W_SHOT(W.b?.[UP(a)]?.stats), B = W_SHOT(W.b?.[UP(b)]?.stats); if (!A?.d || !A?.h || !B?.d || !B?.h) return null; return { k: Math.ceil(B.h / A.d), d: Math.ceil(A.h / B.d) }; }
function vPartida() {
  const es = L() === "es", back = `<a class="back" href="#historial">‹ ${t("history")}</a>`;
  const b = battles.find(x => x.t === selGame);
  if (!b) return back + `<div class="empty">${es ? "No encuentro esa partida (se guardan los últimos 60 días)." : "Game not found (the last 60 days are kept)."}</div>`;
  MU();
  const me = String(cur() || "").replace("#", ""), win = isWin(b), myBr = b.br?.name;
  const typ = b.type === "soloRanked" ? (es ? "Clasificatoria" : "Ranked") : b.type === "ranked" ? (es ? "Copas" : "Trophies") : b.type === "friendly" ? (es ? "Amistosa" : "Friendly") : (b.type || "");
  const dur = b.du ? `${Math.floor(b.du / 60)}:${String(b.du % 60).padStart(2, "0")}` : null;
  const ranked = b.type === "soloRanked";
  const chip = (txt, cls = "") => `<span class="pchip ${cls}">${txt}</span>`;
  const prow = p => { const [tag, name, br, tr, pw, , bot] = p; const isMe = tag === me, star = b.sp && b.sp === tag;
    return `<li class="${isMe ? "me" : ""}">${br ? brLink({ name: br }, brImg({ name: br }, 36)) : `<span class="abph"></span>`}<div><b>${bot ? esc(name || "Bot") : `<a class="blink" href="#pro-${esc(tag)}">${esc(name || tag)}</a>`}</b><small>${br ? brLink({ name: br }, esc(pretty(br))) : ""}</small></div>
    <div class="pchips">${isMe ? chip(es ? "Tú" : "You", "me") : ""}${star ? chip("★ " + (es ? "Estrella" : "Star"), "star") : ""}${bot ? chip("Bot", "bot") : ""}${pw != null ? chip((es ? "nv. " : "lvl ") + pw) : ""}${tr != null ? chip(ranked && tr <= 22 ? esc(rankName(tr)) : fmt(tr) + " 🏆") : ""}</div></li>`; };
  const avgOf = l => { const v = l.filter(p => !p[6]); const a = k => { const x = v.map(p => p[k]).filter(n => typeof n === "number"); return x.length ? Math.round(x.reduce((s, n) => s + n, 0) / x.length * 10) / 10 : null; }; return { tr: a(3), pw: a(4) }; };
  let teams = "";
  if (b.pl?.length) {
    const solo = String(b.ts || "").startsWith("solo");
    const groups = [...new Set(b.pl.map(p => p[5]))].map(i => b.pl.filter(p => p[5] === i));
    const sd = /showdown/i.test(modeOf(b) || b.mode || "");
    if (solo || groups.every(g => g.length === 1)) teams = `<div class="box" style="margin-top:16px"><h3>${es ? "Clasificación" : "Standings"}</h3><ol class="plist">${b.pl.map(prow).join("")}</ol></div>`;
    else if (sd || groups.length > 2) teams = `<div class="box" style="margin-top:16px"><h3>${es ? "Clasificación" : "Standings"}</h3>${groups.map((g, i) => `<p class="muted small" style="margin:12px 0 0"><b>${es ? "Puesto" : "Place"} ${i + 1}</b>${g.some(p => p[0] === me) ? (es ? " · tu equipo" : " · your team") : ""}</p><ul class="plist">${g.map(prow).join("")}</ul>`).join("")}</div>`;
    else { const mine = groups.findIndex(g => g.some(p => p[0] === me));
      const ordered = mine > 0 ? [groups[mine], ...groups.filter((_, i) => i !== mine)] : groups;
      teams = `<div class="cols" style="margin-top:16px">${ordered.map((g, i) => { const av = avgOf(g); return `<div class="box"><h3>${groups.length === 2 ? (i === 0 ? (es ? "Tu equipo" : "Your team") : (es ? "Rivales" : "Opponents")) : (es ? `Equipo ${i + 1}` : `Team ${i + 1}`)}</h3><p class="muted small" style="margin-top:-4px">${av.tr != null ? (ranked ? (es ? "Rango medio " : "Avg rank ") + esc(rankName(Math.round(av.tr))) : fmt(Math.round(av.tr)) + (es ? " copas de media" : " avg trophies")) : ""}${av.pw != null ? ` · ${es ? "nivel medio" : "avg level"} ${av.pw}` : ""}</p><ul class="plist">${g.map(prow).join("")}</ul></div>`; }).join("")}</div>`; }
  } else if (b.op || b.mt) {
    const r = (x, who) => `<li>${brImg({ name: x[0] }, 36)}<div><b>${brLink({ name: x[0] }, esc(pretty(x[0])))}</b><small>${who}</small></div><div class="pchips">${x[2] != null ? chip((es ? "nv. " : "lvl ") + x[2]) : ""}${x[1] != null ? chip(fmt(x[1]) + " 🏆") : ""}</div></li>`;
    teams = `<div class="cols" style="margin-top:16px"><div class="box"><h3>${es ? "Tu equipo" : "Your team"}</h3><ul class="plist">${(b.mt || []).map(x => r(x, es ? "compañero" : "teammate")).join("")}</ul></div><div class="box"><h3>${es ? "Rivales" : "Opponents"}</h3><ul class="plist">${(b.op || []).map(x => r(x, es ? "rival" : "opponent")).join("")}</ul></div></div>
    <p class="muted small">${es ? "Esta partida es anterior al detalle completo: solo se guardaron los brawlers de cada equipo." : "This game predates full details: only each team's brawlers were saved."}</p>`;
  }
  // Duelos y datos contra cada rival (partidas de dos equipos)
  const opps = b.pl?.length && !String(b.ts || "").startsWith("solo") ? (() => { const myT = b.pl.find(p => p[0] === me)?.[5]; return b.pl.filter(p => p[5] !== myT && !p[6] && p[2]).map(p => p[2]); })() : (b.op || []).map(x => x[0]);
  const vs = myBr && opps.length ? `<div class="box" style="margin-top:16px"><h3>${es ? `Tu ${esc(pretty(myBr))} contra cada rival` : `Your ${esc(pretty(myBr))} vs each opponent`}</h3>
    <table class="tbl"><thead><tr><th>${es ? "Rival" : "Opponent"}</th><th class="n">${es ? "Duelo" : "Duel"}</th><th class="n">${es ? "Comunidad" : "Community"}</th><th class="n">${es ? "Tú" : "You"}</th></tr></thead><tbody>${[...new Set(opps)].map(o => {
      const du = duelOf(myBr, o), mu = muWr(myBr, o, b.type === "soloRanked" ? "ranked" : "trophy"), rec = battles.filter(x => x.br?.name === myBr && ((x.op || []).some(y => y[0] === o) || (x.pl || []).some(y => y[2] === o && y[5] !== (x.pl.find(z => z[0] === me)?.[5])))), w = rec.filter(isWin).length;
      return `<tr><td>${brLink({ name: o }, `<span class="cell-i">${brImg({ name: o }, 26)}${esc(pretty(o))}</span>`)}</td><td class="n">${du ? `<b class="${du.k < du.d ? "pos" : du.k > du.d ? "neg" : ""}">${du.k}·${du.d}</b>` : "—"}</td><td class="n">${mu && mu.n >= 30 ? `<b class="${mu.wr >= 52 ? "pos" : mu.wr <= 48 ? "neg" : ""}">${mu.wr} %</b>` : "—"}</td><td class="n">${rec.length ? `${w}–${rec.length - w}` : "—"}</td></tr>`; }).join("")}</tbody></table>
    <p class="muted small" style="margin:8px 0 0">${es ? "<b>Duelo</b>: ataques tuyos · ataques suyos para derrotaros a igual nivel. <b>Comunidad</b>: % de victorias de tu brawler contra el suyo en miles de partidas. <b>Tú</b>: tus victorias–derrotas con este brawler contra él." : "<b>Duel</b>: your attacks · theirs to defeat each other at equal level. <b>Community</b>: your brawler's win rate against theirs. <b>You</b>: your wins–losses with this brawler against it."}</p></div>` : "";
  return back + `<div class="box gdhead">
    <div class="row"><div class="li-i">${b.br ? brLink(b.br, brImg(b.br, 52)) : ""}<div><h2 style="margin:0">${esc(modeName(modeOf(b)))}</h2><small class="muted">${b.ev?.map ? (b.ev.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(mapNm(b.ev.map))}</a>` : esc(mapNm(b.ev.map))) + " · " : ""}${esc(typ)}</small></div></div>
    <span class="pill ${win ? "si" : "no"}">${b.tc != null ? sign(b.tc) : win ? t("win") : t("loss")}</span></div>
    <div class="pchips" style="margin-top:10px">${chip(whenTxt(parseBT(b.t)))}${b.br ? chip(esc(pretty(b.br.name)) + (b.pw ? ` · ${es ? "nv." : "lvl"} ${b.pw}` : "")) : ""}${b.rank != null ? chip((es ? "Puesto " : "Place ") + b.rank) : ""}${dur ? chip("⏱ " + dur) : ""}${b.sp && b.sp === me ? chip("★ " + (es ? "Jugador estrella" : "Star player"), "star") : ""}${b.bot?.[0] ? chip(`${b.bot[0]} ${es ? "bots rivales" : "bot opponents"}`, "bot") : ""}</div>
  </div>${teams}${vs}
  <p class="muted small" style="margin-top:14px">${es ? "La API oficial no da daño, eliminaciones ni otras estadísticas de dentro de la partida." : "The official API doesn't provide damage, kills or other in-match stats."}</p>`;
}


// Retos del día: se generan solos con tus datos y se marcan solos al jugar (sustituyen a las tareas a mano)
function retosBox(wins, tc, evs, tb) {
  const es = L() === "es", list = [];
  const goalW = wins >= 5 ? 8 : 5; list.push({ t: es ? `Gana ${goalW} partidas` : `Win ${goalW} games`, v: wins, g: goalW });
  const goalT = tc >= 100 ? 200 : 100; list.push({ t: es ? `Suma +${goalT} copas` : `Gain +${goalT} trophies`, v: Math.max(0, tc), g: goalT });
  if (evs.length) { const g = Math.min(5, evs.length); list.push({ t: es ? `Juega ${g} eventos distintos` : `Play ${g} different events`, v: Math.min(g, evs.filter(e => e.done).length), g }); }
  const MS = [500, 750, 1000, 1250, 1500, 2000];
  const near = brawlers().map(b => { const m = MS.find(x => x > b.trophies); return m ? { b, m, left: m - b.trophies } : null; }).filter(x => x && x.left <= 60).sort((a, b) => a.left - b.left)[0];
  if (near) { const start = near.m - 60; list.push({ t: es ? `Lleva a ${near.b.nice} a ${fmt(near.m)} copas (te faltan ${near.left})` : `Get ${near.b.nice} to ${fmt(near.m)} trophies (${near.left} to go)`, v: Math.max(0, near.b.trophies - start), g: 60, br: near.b }); }
  const today = new Set(tb.map(b => b.br?.name).filter(Boolean)); list.push({ t: es ? "Juega con 3 brawlers distintos" : "Play 3 different brawlers", v: Math.min(3, today.size), g: 3 });
  const done = list.filter(x => x.v >= x.g).length;
  return `<div class="box retos"><div class="row"><h3 style="margin:0">${es ? "Retos de hoy" : "Today's challenges"}</h3><span class="muted small">${done}/${list.length}</span></div>
    <ul>${list.map(x => { const ok = x.v >= x.g, p = Math.min(100, Math.round(x.v / x.g * 100)); return `<li class="${ok ? "ok" : ""}"><span class="rck">${ok ? "✓" : ""}</span><div><b>${x.br ? brLink(x.br, esc(x.t)) : esc(x.t)}</b><div class="bar"><i style="width:${p}%"></i></div></div><small>${ok ? (es ? "¡Hecho!" : "Done!") : `${fmt(Math.min(x.v, x.g))}/${fmt(x.g)}`}</small></li>`; }).join("")}</ul>
    <p class="muted small" style="margin:8px 0 0">${es ? "Se marcan solos al jugar y cambian cada día." : "They tick themselves as you play and change every day."}</p></div>`;
}

// ───────── vista: guías ─────────
// Lista de tarjetas: cada guía se abre en su propia página (#guia-ID). Sin paneles que se desplieguen:
// algunos Android pintaban mal la página al crecer y encoger los desplegables.
const guideList = () => window.CONTENT?.guides?.[L()] || window.CONTENT?.guides?.es || [];
function vGuias() {
  // "Guías y consejos" abre directamente una guía completa; arriba, botones de texto para saltar a las demás
  const g = guideList(); if (!g.length) return `<h2>${t("tabs.guias")}</h2>`;
  const id = g.some(x => x.id === selGuide) ? selGuide : g.some(x => x.id === settings.lastGuide) ? settings.lastGuide : g[0].id;
  if (settings.lastGuide !== id) { settings.lastGuide = id; saveSettings(); }
  const i = g.findIndex(x => x.id === id), x = g[i], prev = g[i - 1], next = g[i + 1];
  const nav = (y, lbl) => y ? `<a class="box gnav" href="#guia-${esc(y.id)}"><small class="muted">${lbl}</small><b>${esc(y.title)}</b></a>` : "<span></span>";
  return `<h2>${t("tabs.guias")}</h2>
  <nav class="gchips" aria-label="${t("tabs.guias")}">${g.map(y => `<a class="chip" href="#guia-${esc(y.id)}" aria-current="${y.id === id ? "page" : "false"}">${esc(y.title)}</a>`).join("")}</nav>
  <article class="box guidepg"><div class="gph">${x.icon || ""}<h2>${esc(x.title)}</h2></div><div class="gbody">${x.body}</div></article>
  <div class="gnavs">${nav(prev, L() === "es" ? "Anterior" : "Previous")}${nav(next, L() === "es" ? "Siguiente" : "Next")}</div>`;
}

// ───────── vista: historial ─────────
function vHistorial() {
  const days = Object.keys(hist.days).sort();
  if (!days.length) return `<h2>${t("history")}</h2><div class="empty">${t("histEmpty")}</div>`;
  const dfmt = d => new Date(d + "T12:00").toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" });
  const rows = days.slice(-14).reverse().map(d => { const prev = days[days.indexOf(d) - 1]; const dt = prev ? hist.days[d].total - hist.days[prev].total : null; return `<tr><td>${dfmt(d)}</td><td class="n">${fmt(hist.days[d].total)}</td><td class="n ${dt > 0 ? "up" : dt < 0 ? "down" : ""}">${dt == null ? "—" : sign(dt)}</td></tr>`; }).join("");
  const ref = days[Math.max(0, days.length - 8)];
  const top = brawlers().map(b => ({ b, d: b.trophies - (hist.days[ref]?.b?.[b.id] ?? b.trophies) })).filter(x => x.d).sort((a, b) => b.d - a.d).slice(0, 8);
  return `<h2>${t("history")}</h2>
  <div class="box"><h3>${t("perDayTotal")}</h3><div class="fig" id="chart"><svg id="svg"></svg></div></div>
  <div class="cols" style="margin-top:20px">
    <div class="box"><h3>${t("lastDays")}</h3><table class="tbl"><thead><tr><th>${t("day")}</th><th class="n">${t("totalTrophies")}</th><th class="n">${t("change")}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="box"><h3>${t("weekTop")}</h3>${top.length ? `<table class="tbl"><tbody>${top.map(x => `<tr><td>${brN(x.b, `<span class="cell-i">${brImg(x.b, 24)}${esc(x.b.nice)}</span>`)}</td><td class="n ${x.d > 0 ? "up" : "down"}">${sign(x.d)}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">${t("notEnough")}</p>`}</div>
  </div>`;
}
function drawChart() {
  const s = $("svg"); if (!s) return;
  const days = Object.keys(hist.days).sort(), v = days.map(d => hist.days[d].total);
  const W = s.clientWidth, H = s.clientHeight, pad = { l: 56, r: 14, t: 14, b: 28 };
  if (!W || !H) return;
  if (v.length < 2) { s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".6">${esc(t("comeBack"))}</text>`; return; }
  const min = Math.min(...v), max = Math.max(...v), span = Math.max(1, max - min);
  const x = i => pad.l + i * (W - pad.l - pad.r) / (v.length - 1), y = n => pad.t + (1 - (n - min) / span) * (H - pad.t - pad.b);
  const path = v.map((n, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(n).toFixed(1)).join(" ");
  const ticks = [min, min + span / 2, max].map(n => `<text x="${pad.l - 8}" y="${y(n) + 4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${fmt(Math.round(n))}</text><line x1="${pad.l}" x2="${W - pad.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".1"/>`).join("");
  const lbl = W > 520 ? [0, v.length - 1].map(i => `<text x="${x(i)}" y="${H - 8}" text-anchor="${i ? "end" : "start"}" font-size="12" fill="currentColor" opacity=".6">${new Date(days[i] + "T12:00").toLocaleDateString(loc(), { day: "numeric", month: "short" })}</text>`).join("") : "";
  s.innerHTML = `${ticks}${lbl}<path d="${path} L${x(v.length - 1)} ${H - pad.b} L${x(0)} ${H - pad.b}Z" fill="#ffc21a" opacity=".25"/><path d="${path}" fill="none" stroke="#ffc21a" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="5" fill="#ff3d7f"/>`;
}
const chartObs = new ResizeObserver(() => drawCharts());

// ───────── vista: ajustes ─────────
function vAjustes() {
  const a = sdAvg();
  const mine = settings.player, mineName = !viewTag && P ? clean(P.name) : ((meta?.players || []).find(p => p.tag === mine)?.name || "");
  return `<h2>${t("settings")}</h2><div class="form">
    ${followBox(true)}
    ${statusBox()}
    <div class="box"><h3>${t("langT")}</h3><div class="lang lang2" role="group" aria-label="Idioma / Language"><button data-lang="es" aria-pressed="${L() === "es"}">Español</button><button data-lang="en" aria-pressed="${L() === "en"}">English</button></div></div>
    <form class="box myprof" id="myProfForm"><h3>${t("myProfile")}</h3>
      <p class="small" style="margin:0 0 8px">${mine ? t("myProfileNow", { n: esc(clean(mineName) || mine), t: esc(mine) }) : t("myProfileNone")}</p>
      <div class="addrow"><input id="myTagIn" value="${esc(mine || "")}" placeholder="#2VQRL22VL8" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="${t("tag")}"><button class="pri">${t("saveMine")}</button></div>
      <p class="err" role="alert"></p><p class="muted small">${t("myProfileHelp")}</p></form>
    <label class="tog"><input type="checkbox" id="imgset" ${imgs() ? "checked" : ""}> ${t("showImages")}<small>${t("showImagesHelp")}</small></label>
    <label>${t("resetHour")}
      <select id="rh">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h == rh() ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select>
      <small>${t("resetHelp")}</small></label>
    <label>${t("avgSet")}
      <input id="avgset" type="number" step="0.5" min="0" placeholder="${t("automatic")} (${fmt1(a.v)})" value="${settings.avg ?? ""}">
      <small>${t("avgHelp")}</small></label>
    <label>${t("backup")}
      <textarea id="bk" rows="4" style="font:13px monospace;border-radius:12px;padding:10px;border:2px solid var(--line);background:var(--card)">${esc(JSON.stringify(my))}</textarea>
      <small>${t("backupHelp")}</small></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" id="cpy">${t("copy")}</button><button id="imp">${t("import")}</button><button id="rstchk">${t("resetTasks")}</button></div>
    <p class="muted small" id="amsg"></p>
    <p class="muted small">${t("install")}</p>
  </div>`;
}
