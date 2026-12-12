// Copa a Copa · core.js: utilidades, idiomas, imágenes, estado y metas
// Los archivos se cargan en orden (ver index.html) y comparten el ámbito global.
// ───────── utilidades ─────────
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const parseBT = s => new Date(String(s).replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, "$1-$2-$3T$4:$5:$6"));
const localKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const pretty = n => String(n || "").toLowerCase().replace(/(^|[\s\-&.])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
const isShowdown = m => /showdown/i.test(m || "");
const clean = s => String(s ?? "").replace(/<\/?c\d*>/gi, "").trim();

// etiquetas para las tablas apiladas en móvil
new MutationObserver(() => { for (const c of document.querySelectorAll(".stack td:not([data-l])")) { let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan; c.dataset.l = c.closest("table").rows[0].cells[i]?.textContent || ""; } }).observe(document.documentElement, { childList: true, subtree: true });

// ───────── idiomas ─────────
let settings = ls.get("mc:settings", { player: null, avg: null, period: 7 });
if (settings.v !== 2) { delete settings.resetHour; settings.v = 2; }
if (!settings.lang) settings.lang = (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
const L = () => settings.lang;
const rh = () => settings.resetHour ?? meta?.resetHour ?? 9;
const loc = () => L() === "es" ? "es-ES" : "en-GB";
const I18N = {
  es: {
    welcomeT: "Pon tu tag y mira tus datos", welcomeHelp: "Lo ves en tu perfil del juego, debajo de tu nombre (empieza por #). Ahora mismo estás viendo un perfil de ejemplo.", welB1: "Qué brawler y qué mapa te convienen ahora", welB2: "Contra quién pierdes y cuántos bots te tocan", welB3: "Tu progreso de copas día a día", demoTag: "ejemplo",
    followT: "Guarda tu historial", followTxt: "El juego solo deja ver tus últimas 25 partidas. Si lo activas, la app las guarda cada 20 minutos y tu análisis irá teniendo semanas de datos, aunque no entres.", followPriv: "Solo se guardan datos públicos del juego. Se borra solo si pasas {d} días sin entrar o si lo desactivas.", followOn: "Activar", followLater: "Ahora no", followIsOn: "Historial guardado: activado", followIsOnTxt: "La app guarda tus partidas cada 20 minutos.", followOff: "Desactivar y borrar", followDone: "Activado: desde ahora se guardan tus partidas", followRemoved: "Desactivado: tus datos guardados se borran en la próxima actualización", followErr: "No se ha podido cambiar ahora. Prueba en un rato.", followSince: "Guardando desde el {d}",
    fewGames: "Solo hay {n} partidas en este análisis: el juego da las 25 últimas.", fewGamesOn: "Ya se están guardando tus partidas: en unos días el análisis será mucho más completo.", fewGamesCta: "Activa «Guardar tu historial» para que la app las vaya acumulando.",
    staleT: "Datos sin actualizar desde hace {h} h", staleTxt: "La API oficial de Brawl Stars no responde ahora mismo. La web sigue funcionando con los últimos datos y se pondrá al día sola.",
    appName: "Copa a Copa", tagline: "Metas, copas y prestigios", loading: "Cargando…", noData: "Sin datos todavía", player: "Jugador",
    tabs: { hoy: "Hoy", perfil: "Perfil", metas: "Metas", brawlers: "Brawlers", analisis: "Análisis", club: "Club", coleccion: "Colección", pros: "Pros", meta: "Meta", guias: "Guías", mapas: "Mapas", historial: "Historial", ajustes: "Ajustes" },
    metaIntro: "Calculado con {g} partidas de los {p} mejores jugadores del mundo en los últimos {d} días. Se actualiza cada ~2 h.", tierAuto: "Tier list según los datos", tierCurated: "Tier list del parche",
    tierAutoNote: "Los mejores jugadores ganan casi siempre, así que fíjate en las diferencias, no en el número. Orden por % de victorias ajustado: un brawler con pocas partidas se acerca a la media hasta tener más datos. Solo entran los que tienen {n} partidas o más. Cada etiqueta muestra % de victorias · partidas.",
    forEvents: "Mejores elecciones para los eventos de ahora", onMap: "en este mapa", onMode: "en este modo", noPicks: "Aún no hay suficientes partidas de pros en este evento (mínimo 3 por brawler).",
    mostPicked: "Los más elegidos", mostPickedNote: "Porcentaje de partidas de los pros en las que se eligió cada brawler.",
    guidesIntro: "Consejos para subir copas y entender el juego. Pulsa un título para abrirlo.",
    openNewTab: "Abrir su perfil en una pestaña nueva", myProfile: "Mi perfil", myProfileNow: "Tu perfil guardado es <b>{n}</b> ({t}). Es el que se abre siempre al entrar.", myProfileNone: "Aún no has guardado tu perfil.",
    saveMine: "Guardar como mi perfil", myProfileHelp: "Al pulsar el nombre de otro jugador se abre en una pestaña nueva; tu perfil no cambia.", mineSaved: "Perfil guardado. Esta web abrirá siempre tus datos.",
    rankedNow: "Clasificatoria", bestEver: "mejor:", winsTotal: "victorias totales", winsSplit: "{s} individual · {d} dúo · {t} 3c3", onStreak: "En racha:", streakNow: "Racha de victorias actual", maxStreak: "racha máx.", sStreak: "Mejor racha",
    cBufG: "Buffie de gadget", cBufS: "Buffie de estelar", cBufH: "Buffie de hipercarga", buffiesS: "Buffies",
    seeLess: "Ver menos", fav: "Guardar en favoritos", unfav: "Quitar de favoritos", inFavs: "En favoritos", favAdded: "{n} guardado en favoritos. Ya puedes compararte con él en Análisis.", favRemoved: "{n} quitado de favoritos.",
    copyTag: "Copiar tag", level: "nivel", shareProfile: "Copiar enlace del perfil", linkCopied: "Enlace copiado: pégalo donde quieras.", bestTrophies: "récord de copas",
    rankedTitle: "Clasificatoria", seasonBest: "Mejor de la temporada", allTimeBest: "Mejor de siempre", noRanked: "Sin datos de clasificatoria.", winsTitle: "Victorias",
    topBrawlers: "Tus mejores brawlers", prestigeDist: "Prestigios", noPrestige: "Sin prestigio", streaksNow: "Rachas actuales", streaksMax: "Rachas máximas", powerDist: "Brawlers por nivel de poder",
    showImages: "Mostrar imágenes del juego", showImagesHelp: "Iconos de brawlers, de jugador y escudos de club (CDN público de Brawlify, material de Supercell sin modificar).",
    more: "Más", whatNow: "¿Qué juego ahora?", whatNowSub: "Según tus partidas, tus metas y lo que funciona entre los pros en los eventos de ahora.",
    whyMode: "Ganas el {p} % en {m}", whyPro: "Los pros ganan el {p} % con él aquí", whyGoal: "Le faltan {n} para {m}", whyQueue: "Está en tu cola de metas", whyStreak: "Va en racha: {n} seguidas", whyPower: "Nivel {n}: bien equipado",
    noBrawler: "No encuentro ese brawler.", notUnlocked: "Aún no lo tienes", descEn: "(descripción en inglés)", toMilestone: "para {m}", abilities: "Habilidades", owned: "Lo tienes", notOwned: "No lo tienes",
    infoSoon: "Las descripciones llegarán con la próxima actualización (~2 h).", moreInfo: "Más información en Brawlify", proUse: "Entre los mejores jugadores", proUseLine: "de victorias en {n} partidas de los pros (7 días)", proNone: "Los pros no lo han usado esta semana.",
    bestMaps: "Sus mejores mapas", yourGames: "Tus partidas con él", yourGamesLine: "{n} partidas guardadas · {p} % de victorias", noGamesBr: "No hay partidas tuyas con él en los últimos 21 días.", brHistory: "Sus copas día a día",
    histIntro: "Cada vez que la web se actualiza guarda una «foto» de tus copas; la última de cada día queda en el historial. Así puedes ver cuánto subes cada día, tu evolución y la de cada brawler. Empieza a llenarse desde el primer día y se completa con el tiempo.",
    hToday: "desde ayer", h7: "últimos 7 días", h30: "últimos 30 días", hBest: "tu mejor día ({d})", hBestNone: "mejor día (aún sin datos)", hPerDay: "Copas ganadas o perdidas cada día", hBrawler: "Evolución de un brawler", pickBrawler: "Elige un brawler", hBrawlerHelp: "Elige un brawler para ver cómo han cambiado sus copas.",
    clubWeek: "Esta semana en el club", clubWeekSoon: "Las partidas de los miembros se empiezan a seguir con la próxima actualización (~2 h).", mvp: "MVP (más copas)", mostActive: "Más activo", bestWr: "Mejor % de victorias", clubWeekNote: "Se actualiza cada ~2 h con las partidas de todos los miembros de los últimos 7 días.",
    shareCard: "Crear tarjeta para compartir", share: "Compartir", download: "Descargar imagen", close: "Cerrar", unofficial: "Contenido no oficial, sin relación con Supercell.",
    bufGd: "Mejora extra del gadget de este brawler.", bufSd: "Mejora extra de su habilidad estelar.", bufHd: "Mejora extra de su hipercarga.", xNote: "Las «x» de las descripciones son valores que cambian con el nivel del brawler.",
    mapsIntro: "{n} mapas activos ahora mismo. Toca uno para ver los mejores brawlers, tus partidas y qué te conviene jugar.", hLeft: "quedan {h} h {m} min", mLeft: "quedan {m} min", mapGone: "Este mapa ya no está en la rotación.",
    mapBest: "Mejores brawlers aquí (pros)", onMapNote: "Partidas de los mejores jugadores en este mapa (7 días).", onModeNote: "Pocos datos en este mapa: se muestran los de todo el modo.", forYou: "Para ti en este mapa", yourMapGames: "Tus partidas en este mapa", noMapGames: "Aún no has jugado este mapa en los últimos 21 días.",
    sub: { mapas: "En rotación", mapasall: "Todos los mapas", perfil: "Resumen", historial: "Historial", brawlers: "Lista", coleccion: "Colección", meta: "Meta", guias: "Guías y consejos" }, install2: "Instalar app", installed: "App instalada.", legalLink: "Legal, privacidad y fuentes",
    installTitle: "Instalar Copa a Copa", installIOS: "En iPhone o iPad: abre esta web en Safari, pulsa el botón Compartir (el cuadrado con la flecha) y elige «Añadir a pantalla de inicio».", installOther: "Abre el menú del navegador (⋮ o ⋯) y elige «Instalar app» o «Añadir a pantalla de inicio». Si no aparece, puede que ya esté instalada.",
    allMaps: "Todos los mapas", topClubs: "Top de clubes", clubsSoon: "El ranking de clubes llegará con la próxima actualización (~2 h).", myClub: "Mi club", requiredT: "copas para entrar", clubWeekOnlyOwn: "El resumen semanal solo está disponible para los clubes que sigue la web.",
    moreData: "Más datos del jugador", fame: "Fama", recRobo: "Récord Robo Rumble", recBig: "Récord como Gran Brawler", champ: "Clasificado al Championship", yes: "sí", no: "no", nameColor: "Color del nombre", brawlersMax: "Brawlers al nivel 11", trophiesAvg: "Copas de media por brawler",
    allOpt: "Todos", modeL: "Modo", mapL: "Mapa", clearF: "Quitar filtros", by_br: "Por brawler", by_mode: "Por modo", by_map: "Por mapa",
    envL: "Entorno", mapBest2: "Mejores brawlers aquí", srcPros: "Pros", srcCom: "Comunidad", comMapNote: "Calculado con {n} partidas de este mapa que ha recogido la app (pros, clubes y jugadores de la web, 7 días).", comModeNote: "Pocos datos de este mapa: se usan {n} partidas de todo el modo.", mapData: "Datos del mapa", proGamesMap: "Partidas de pros en este mapa (7 días)", comGamesMap: "Partidas recogidas por la app (7 días)", pickTop: "Brawler más fuerte aquí", mapOnBrawlify: "Ver el mapa en Brawlify", mapDataNote: "Estadísticas propias de la app, no oficiales. Mejoran cuantos más jugadores la usan.",
    sortHint: "Toca una cabecera para ordenar (otra vez para invertir).", missingS: "Faltan",
    favEmpty: "Aún no tienes favoritos. Pulsa la ☆ junto a cualquier jugador (rankings, tu club, su perfil… o el tuyo propio) para seguirlo aquí y compararte con él en Análisis.",
    patchTitle: "Último parche: quién sube y quién baja", k_buff: "Mejora", k_nerf: "Nerfeo", k_mix: "Cambio", trendTitle: "Tendencia entre los pros", trendSoon: "Las tendencias aparecerán cuando la web lleve unos días guardando datos.", trendFew: "Llevamos {n} días de datos; en cuanto haya 4 se verá la tendencia.", goingUp: "▲ Se juegan más", goingDown: "▼ Se juegan menos", trendNote: "Cambio en la cuota de uso entre los pros respecto a hace 4 días (ventanas de 7 días; pp = puntos porcentuales).", comTop: "Más ganadores en la comunidad ({n} partidas)", comTopNote: "Estadística propia con partidas de pros, clubes y jugadores de la web (7 días, mínimo 30 partidas).",
    openMap: "Abrir el mapa", openBrawler: "Abrir la ficha del brawler", streamsTitle: "Directos", allStreams: "Todos los directos de Brawl Stars en Twitch", noLive: "Ahora mismo no hay ningún canal de tu lista en directo.", followedChannels: "Canales que sigues ({n} sin emitir)", addChannel: "Añadir canal de Twitch (nombre o enlace)", streamsNote: "Se comprueba cada pocos minutos si están en directo (Twitch, vía decapi.me). Puedes añadir el canal de cualquier jugador; en la página de un pro puedes enlazarlo con su perfil.", liveNow: "En directo", liveUnknown: "No se ha podido comprobar ahora (se reintenta en unos minutos)", offline: "Sin emitir", proNotFound: "No se ha podido cargar este jugador.", fullProfile: "Perfil completo", proPlays: "Lo que juega ({n} partidas recientes)", proTopBrawlers: "Sus brawlers con más copas", proTopSoon: "Disponible para los pros que sigue la web (se actualiza cada ~2 h).", linkStream: "¿Hace directos?", twitchUser: "Usuario de Twitch", save: "Guardar", saved: "Guardado", linkStreamNote: "Si sabes que este jugador emite en Twitch, pon su usuario y te avisaremos aquí y en Pros cuando esté en directo. Se guarda solo en tu dispositivo.", clubOfNone: "Este jugador no está en ningún club o no se ha podido consultar.", allMapsT: "Todos los mapas", allMapsIntro: "Catálogo de {n} mapas ({a} activos) con su modo, entorno y la última vez que se vieron.", searchMap: "Buscar mapa…", onlyActive: "Solo activos", nMaps: "{n} mapas", inRotation: "En rotación", mapOff: "Retirado", lastSeen: "Visto por última vez: {d}", mapsSrc: "Datos de mapas: BrawlAPI (Brawlify) y el historial de rotación que guarda la web. Los nombres en español son traducción propia, no oficial.", notInRotation: "No está en rotación ahora", seeFullMap: "Ver mapa completo", tagTeamNote: "«Tag Team» es el nombre que da la API oficial de Supercell a este evento; ni Brawlify ni la wiki tienen todavía una ficha de sus reglas. Sus mapas son de Duelos y usa ese icono.", statsTitle: "Estadísticas", lvl1: "Nivel 1", lvl11: "Nivel 11", mainAttack: "Ataque", superL: "Súper", rangeL: "Alcance del ataque", superRangeL: "Alcance del súper", reloadL: "Recarga", speedL: "Velocidad", superChargeL: "Carga de súper por golpe", hyperMultL: "Velocidad de carga de la hipercarga", cooldownL: "Recarga del gadget", statsNote: "Valores base según la", statsNote2: "Cada nivel suma un 10 % de la vida y el daño base (nivel 11 = el doble que el nivel 1). Por defecto ves el nivel de tu brawler. Datos de la", topWorldBr: "Mejores del mundo con este brawler", topProsBr: "Pros que lo juegan (7 días)", topProsBrNote: "Partidas y % de victorias de los mejores jugadores que sigue la web.", topProsNone: "Ningún pro de los que sigue la web lo ha jugado esta semana.", rkSoon: "El ranking por brawler llegará con la próxima actualización.", withBuffie: "Con buffie", dN: "{n} días", tipMapBest: "Tu mejor mapa: {m} ({p} % en {n} partidas).", tipMapWorst: "En {m} solo ganas el {p} % ({n} partidas): mira en su página qué juegan los pros.", tipTilt: "Después de perder 2 seguidas ganas solo el {a} % (tu media es {p} %). Tras dos derrotas, descansa unos minutos o cambia de modo.", tipLowPower: "Juegas mucho con {b} y está a nivel {p}: subirlo a 11 te dará más vida y daño (y lo necesitas para clasificatoria).", tipFatigue: "En sesiones largas tu % de victorias baja del {a} % al {z} % al final. Mejor partidas más cortas.", tipBetter: "Vas {d} puntos mejor de % de victorias que en los {n} días anteriores. ¡Sigue así!", tipWorse: "Vas {d} puntos peor de % de victorias que en los {n} días anteriores: revisa por modo y por brawler qué ha cambiado.", tipHiddenMode: "En {m} llevas un {p} % con pocas partidas ({n}): puede ser un buen modo para subir copas.",
    newVersion: "Hay una versión nueva de Copa a Copa.", updateNow: "Actualizar",
    evUnplayed: "{n} de {t} sin jugar hoy",
    ptypeLbl: "Tipo de partida", pt_trophy: "Copas", pt_ranked: "Clasificatoria", pt_all: "Todo", ptn_trophy: "Partidas de copas (camino de trofeos). Los pros suelen jugarlas con brawlers de pocas copas, así que sus % de victorias salen muy altos.", ptn_ranked: "Partidas de clasificatoria: con selección y vetos, el meta más competitivo. Hay menos partidas, así que los % pueden variar más.", ptn_all: "Todas las partidas juntas (copas, clasificatoria, amistosas y torneos).", ptypeEmpty: "Todavía no hay partidas de este tipo registradas esta semana.",
    ttTitle: "¿Qué es Tag Team?", fmt1v1: "1 contra 1", fmtSolo: "{n} jugadores, todos contra todos", fmtTeams: "{x} equipos de {y}", ttFormat: "Según las partidas que ha registrado la web, se juega con {f} ({n} partidas).", ttNoData: "Cuando la web registre partidas de este evento te diremos su formato (equipos y jugadores).",
    langT: "Idioma",
    srcCom2: "Comunidad", tierComNote: "Calculada con {g} partidas recientes de la comunidad (se cuentan los 6 brawlers de cada partida). Mínimo {n} apariciones; el % se ajusta hacia la media cuando hay pocos datos.", updatedOn: "actualizada el {d}", mayBeOld: "puede estar desfasada", patchAge: "Publicado hace {n} días. Si ha salido otro ajuste de equilibrio después, esto puede no estar al día.",
    comUseLine: "de victorias en la comunidad · {n} partidas · aparece en el {p} % de las partidas",
    srcStatus: "Estado de las fuentes de datos", srcStatusNote: "Si una fuente falla, la web sigue usando lo último que se guardó de ella. Las imágenes principales tienen copia propia por si Brawlify no responde.", lastOk: "funcionando · {a}", lastErr: "último fallo {a}", agoM: "hace {n} min", agoH: "hace {n} h", daysAgo: "hace {n} días", crawlInfo: "{p} jugadores en cola, {m} partidas nuevas en la última pasada",
    howShort: "¿Primera vez? Así funciona", howT: "Copa a Copa en 30 segundos", how1t: "1. Pon tu tag", how1: "Arriba, con la lupa (o en Ajustes). Lo ves en tu perfil del juego, empieza por #.", how2t: "2. Elige metas", how2: "En Metas pon objetivos de copas por brawler o para todos, y ve cuántas partidas te faltan.", how3t: "3. Mira qué jugar", how3: "Hoy te sugiere brawler y mapa según tus partidas, tus metas y lo que funciona en los eventos de ahora.", how4t: "4. Explora", how4: "Toca cualquier brawler, mapa, jugador o club para ver su ficha. En Meta tienes lo más fuerte del momento.", gotIt: "Entendido",
    rivT: "Tus rivales", rivSoon: "Desde hoy la web guarda con quién y contra quién juegas. En cuanto tengas partidas nuevas verás aquí el nivel de tus rivales, tus counters y tus mejores compañeros.", rivIntro: "Basado en {n} partidas con datos de rivales (se guardan desde el 11 de diciembre de 2026).", rivTrophy: "Copas de los rivales", rivPower: "Nivel de poder", rivRanked: "Clasificatoria: rango del lobby", rivals: "Rivales", rivStronger: "Más copas que tú", rivEven: "Igualados", rivWeaker: "Menos copas que tú", rivTrophyNote: "Copas medias del brawler de tus rivales frente a las del tuyo (±15 % cuenta como igualado).", rivOutPw: "Te superan en nivel", rivEvenPw: "Mismo nivel", rivUpPw: "Les superas en nivel", rivPowerNote: "Nivel medio de poder de los brawlers rivales frente al tuyo (medio nivel o más de diferencia).", rivHigherR: "Rango superior", rivSameR: "Mismo rango", rivLowerR: "Rango inferior", rivRankedNote: "La API no da el elo de cada jugador, solo su rango; aquí ves la media del lobby.", rivHard: "Contra los que más pierdes (por debajo de tu media)", rivEasy: "Contra los que más ganas", rivMates: "Mejores compañeros", rivCountersNote: "% de victorias en partidas por equipos con ese brawler en el equipo rival o en el tuyo (mínimo {n} partidas).", lobbyVs: "rivales ~{t} copas · nv. {p}",
    cntT: "Counters de {b}", cntBad: "Le cuesta contra", cntGood: "Gana a", cntNote: "% de victorias en partidas por equipos de la comunidad (últimos {d} días, sin bots), ajustado hacia el 50 % cuando hay pocos datos. El número pequeño es cuántos enfrentamientos hay.", botsT: "Bots", botsLine: "Hubo bots en el {p} % de tus partidas ({r} % de tus rivales); en supervivencia, en el {sd} %.", botsWr: "Ganas el {a} % con bots y el {b} % sin ellos.", botsHow: "Un bot es una cuenta sin perfil real: no existe, o tiene nivel 1, 0 copas y ningún historial. La mayoría se llaman «Brawler», pero en copas bajas (menos de ~800) también hay bots con otros nombres, como anuncios de canales de Telegram. La web comprueba el perfil de cada «Brawler» y de todos los jugadores de tus partidas en lobbies de menos de 1000 copas. No se juzga a nadie por cómo juega: solo cuenta si la cuenta es real. Los bots no entran en las medias de nivel ni en los counters.", tipsT: "Consejos", tipPwH: "Te están sacando nivel", tipPwB: "Con {b} juegas a menudo contra brawlers de más nivel ({n} partidas) y ganas el {p} %, frente al {e} % cuando vais igualados. Subirlo de nivel o equiparle bien es lo que más te ayudaría.", tipCntH: "Contra {e}", tipCntYes: "Con {b} ganas solo el {p} % contra {e} ({n} partidas). La comunidad lo confirma: {b} gana el {c} % de {cn} enfrentamientos.", tipCntNo: "Con {b} ganas el {p} % contra {e} ({n} partidas), pero en la comunidad {b} gana el {c} % ({cn} enfrentamientos): probablemente es el mapa, el equipo o mala suerte, no un counter.", tipAlt: "Le ganan mejor y los tienes: {l}.", tipBanH: "Para vetar en clasificatoria", tipBanB: "Contra {e} ganas solo el {p} % en clasificatoria ({n} partidas). Si te toca vetar, es buen candidato.",
    noBotsBtn: "Sin partidas con bots", noBotsOn: "Viendo solo partidas contra jugadores reales ({n}). Se pueden distinguir desde el 11 de diciembre de 2026.", noBotsOff: "Incluye partidas con bots (cuentan para tus copas igual).",
    patchDays: "hace {n} días", patchSrc: "notas completas", patchEnNote: "La wiki en español todavía no ha publicado este parche, así que los cambios salen tal cual en inglés (texto oficial). Cuando lo publique, aparecerán en español automáticamente.", patchAuto: "Se actualiza solo cuando la Brawl Stars Wiki publica un parche nuevo.", effMeasured: "Comunidad: {a} % → {b} % ({d} pp)", effNow: "Ahora gana el {b} % en la comunidad", effNote: "El efecto compara su % de victorias en la comunidad la semana antes del parche con la última semana.", effWait: "El efecto medido aparecerá cuando haya una semana de datos de antes y de después de un parche.",
    checking: "Buscando datos nuevos…", live: "En directo", refLive: "Datos en directo: actualizados ahora mismo.", liveFail: "No se pudo conectar con el servidor en directo. Mostrando los últimos datos guardados.",
    viewing: "Estás viendo a {n}", useAsMine: "Usar como mi perfil", backToMine: "Volver a mi perfil", nowMine: "Ahora este es tu perfil en este dispositivo.",
    findT: "Ver un jugador", findHelp: "Escribe el tag de un jugador (lo ves en su perfil del juego, empieza por #).", tag: "Tag", see: "Ver", badTag: "Ese tag no es válido: debe empezar por # y llevar solo los caracteres 0 2 8 9 P Y L Q G R J C U V.",
    tagNotFound: "No existe ningún jugador con ese tag. Revísalo en el perfil del juego.", needApi: "Para ver jugadores que no están en la web hay que activar el servidor en directo (ver la guía del repositorio).", enterTagFirst: "Escribe tu tag para empezar.",
    clickNeedsApi: "Para abrir el perfil de cualquier miembro, activa el servidor en directo.",
    refresh: "Actualizar", refNew: "Datos nuevos cargados.", refSame: "Ya tienes lo último. GitHub descarga datos nuevos cada ~20 min (próxima en ~{n} min).",
    noClub: "No estás en ningún club.", clubSoon: "Los datos del club llegarán en la próxima actualización (~20 min).", clubTrophies: "copas del club", members: "Miembros", yourPos: "tu puesto", avgMember: "media por miembro",
    clubTopToday: "Hoy el que más sube es {n}: {v} copas.", sTrophies: "Por copas", sWeek: "Más subidos esta semana", sRole: "Por cargo", role: "Cargo", trophiesCap: "Copas", week: "semana",
    rPres: "Presidente", rVice: "Vicepresidente", rSenior: "Veterano", rMember: "Miembro", clubNote: "«Hoy» y «semana» se calculan con las fotos diarias que guarda la web: se completan con los días.", required: "copas mínimas para entrar: {n}",
    progress: "Progreso", cBrawlers: "Brawlers desbloqueados", cPower11: "Al nivel 11", cSkin: "Con skin (750+)", cP1: "Prestigio 1+", cP2: "Prestigio 2+", cGadgets: "Gadgets", cStar: "Habilidades estelares", cHyper: "Hipercargas", cGears: "Equipamientos",
    itemsSoon: "Gadgets, habilidades y equipamientos aparecerán tras la próxima actualización.", missingBr: "Te faltan {n}:", allBrawlers: "¡Tienes todos los brawlers!",
    myCollect: "Mis coleccionables", collectNote: "La API no da skins, pines ni títulos: apunta aquí cuántos tienes y cuántos existen.", have: "Tengo", total: "total", addCollect: "Añadir coleccionable (p. ej. «Skins de Colt»)",
    col: { skins: "Skins", pins: "Pines", icons: "Iconos de jugador", sprays: "Sprays", titles: "Títulos" },
    pending: "Lo que te falta por brawler", showAll: "Ver todos", gadgetsS: "Gadgets", starS: "Estelares", hyperS: "Hiper", gearsS: "Equip.", allDone: "¡Lo tienes todo!",
    prosSoon: "Los rankings y los pros llegarán en la próxima actualización.", follow: "Seguir", following: "Tus favoritos", plays: "juega", noProBattles: "Sin partidas guardadas: solo se descargan las de los mejores del ranking.",
    rankings: "Ranking", searchPro: "Buscar por nombre", global: "Mundial", country: "País ({c})", rankNote: "Mejores 200 jugadores del mundo y de tu país. Pulsa ★ para seguir a alguien y compararte con él en Análisis.",
    proPicks: "Lo que juegan los pros", allModes: "Todos los modos", picksNote: "Brawlers más elegidos por los {n} mejores jugadores del ranking en los últimos 3 días, con su % de victorias. Se actualiza cada ~2 h.",
    foot: "Web hecha por un fan, sin ánimo de lucro. Los datos se actualizan cada ~20 minutos.",
    updNow: "Actualizado ahora", updMin: "Actualizado hace {n} min", updH: "Actualizado hace {n} h",
    warn: "Aviso de la última actualización: ", demo: "Modo demostración: jugadores y partidas inventados. Tus metas y tareas sí se guardan en este navegador.",
    empty: "Todavía no hay datos. Sigue la guía de instalación y lanza la acción «Actualizar datos y publicar».",
    trophies: "copas", club: "club",
    // hoy
    dayStarts: "El día empieza a las {h} (cámbialo en Ajustes).", winsToday: "victorias hoy", trophiesToday: "copas hoy", gamesToday: "partidas hoy", tasksLeft: "tareas pendientes",
    tasks: "Tareas del día", addTask: "Añadir tarea (p. ej. «Misión de Colt»)", newTask: "Nueva tarea", add: "Añadir", remove: "Quitar",
    tasksNote: "El juego no comparte misiones ni recompensas por la API, así que esta lista la marcas tú. Se reinicia sola cada día.",
    events: "Eventos activos", ends: "acaba", playedToday: "Jugado hoy", notPlayed: "Sin jugar", noRotation: "Aún no hay rotación descargada.",
    lastGames: "Últimas partidas", place: "puesto", win: "Victoria", loss: "Derrota", noGames: "Sin partidas guardadas todavía.",
    chk: { d0: "Misiones diarias", d1: "Recompensas de victorias del día", d2: "Recompensas del Brawl Pass", d3: "Regalo gratis de la tienda", d4: "Eventos especiales" },
    // metas
    currentGoal: "Meta actual", pickOne: "Elige un brawler", pickHint: "Pulsa «Meta» en la pestaña Brawlers o añade uno de los que tienes más cerca.",
    trophiesLeft: "copas que faltan", sdGames: "partidas de supervivencia", games: "partidas",
    totalTrophies: "copas totales", totalPrestige: "prestigios totales", withSkin: "con skin (750+)", allTo750: "partidas para que todos lleguen a 750",
    queue: "Cola de metas", queueEmpty: "Cola vacía.", queueNote: "Cuando un brawler llega a su meta sale solo de la cola en la siguiente actualización.", up: "Subir",
    closest: "Más cerca de su hito", left: "faltan {n} para {m}", toQueue: "+ Cola",
    seeMore: "Ver {n} más", goalCount: "{n} brawlers tienen meta propia · {g} partidas de supervivencia para cumplirlas todas.", bulkDone: "Hecho: meta de {v} copas para {n} brawlers. La verás en «Más cerca de su hito» y en la pestaña Brawlers.", bulkNone: "Ningún brawler está por debajo de {v}: prueba con un número más alto.", goalsCleared: "Metas quitadas.",
    allGoal: "Meta para todos", allGoalLbl: "Poner meta a todos los que estén por debajo de", apply: "Aplicar", clearGoals: "Quitar todas las metas",
    avgLine: "Media de copas por partida en supervivencia: <b>{v}</b> {src}.", avgReal: "(calculada con tus últimas {n} partidas)", avgDef: "(valor por defecto hasta tener partidas)", avgYours: " · usando la tuya: {v}",
    ms: { 500: "emotes", 750: "skin", p: "Prestigio {n}" },
    // brawlers
    search: "Buscar brawler", sort: "Ordenar", fAll: "Todos", fU750: "Sin skin (<750)", fU1000: "750–999", fP: "Con prestigio", fGoal: "Con meta",
    sClose: "Más cerca de su hito", sLow: "Menos copas", sHigh: "Más copas", sToday: "Más subidos hoy", sAz: "A–Z",
    skin: "Skin ✓", power: "Poder", best: "récord", today: "hoy", myGoal: "Mi meta", auto: "auto", inQueue: "En cola", goal: "Meta", noMatch: "Nada coincide con el filtro.",
    // análisis
    analysis: "Análisis", period: "Periodo", d7: "7 días", dAll: "Todo ({n} días)",
    winRate: "% de victorias", avgTc: "copas por partida", gamesN: "partidas", bestBrawler: "mejor brawler",
    byMode: "Por modo", byBrawler: "Por brawler", sdPlaces: "Puestos en supervivencia", byHour: "Por franja horaria", perDay: "Copas ganadas o perdidas por día",
    tips: "Para mejorar", noTips: "Juega unas cuantas partidas más y aquí aparecerán consejos basados en tus datos.",
    tipBestMode: "Tu mejor modo es <b>{m}</b>: ganas el {p} % de las partidas.", tipWorstMode: "En <b>{m}</b> ganas solo el {p} %: practica ese modo o evítalo cuando subas copas.",
    tipBadBrawler: "Con <b>{b}</b> pierdes de media {v} copas por partida. Prueba otro brawler en sus modos.", tipGoodBrawler: "<b>{b}</b> es tu brawler más rentable: {v} copas por partida.",
    tipHour: "Juegas mejor entre las <b>{h}</b> ({p} % de victorias).", tipTop4: "En supervivencia individual quedas entre los 4 primeros el {p} % de las veces.",
    brawler: "Brawler", wl: "V–D", net: "Copas", noBattles: "No hay partidas en este periodo.", minGames: "Solo se muestran modos y brawlers con 3 partidas o más.",
    solo: "Individual", duo: "Dúo", times: "veces",
    compare: "Comparar con", compareTitle: "Comparativa", compareNone: "Guarda jugadores como favoritos (☆ junto a su nombre en Club, Pros o al ver su perfil) para compararte con ellos aquí.", you: "Tú", metric: "Dato",
    gamesPerDay: "partidas al día", top4: "top 4 en supervivencia", favMode: "modo favorito", mostPlayed: "brawler más usado",
    // historial
    history: "Historial", histEmpty: "El historial empieza a llenarse desde el primer día que funcione la web.", perDayTotal: "Copas totales por día",
    lastDays: "Últimos días", day: "Día", change: "Cambio", weekTop: "Más subidos esta semana", notEnough: "Aún no hay suficiente historial.", comeBack: "Vuelve mañana para ver la línea",
    // ajustes
    settings: "Ajustes", resetHour: "Hora a la que empieza tu día de juego", resetHelp: "Pon la hora a la que se reinician las misiones diarias en tu zona. Las victorias de hoy, los eventos y la lista de tareas usan esta hora.",
    avgSet: "Copas por partida en supervivencia", automatic: "automático", avgHelp: "Déjalo vacío para usar la media real de tus partidas guardadas.",
    backup: "Copia de seguridad de tus metas y tareas", backupHelp: "Cópialo y pégalo en otro móvil u ordenador, luego pulsa «Importar».",
    copy: "Copiar", import: "Importar", resetTasks: "Restaurar tareas por defecto", copied: "Copiado.", copyFail: "No se pudo copiar: selecciona el texto y cópialo a mano.",
    imported: "Importado.", badBackup: "Ese texto no es una copia válida.", tasksRestored: "Tareas restauradas.",
    install: "Para instalarla como app: en Android (Chrome) menú ⋮ → «Instalar app». En iPhone (Safari) botón Compartir → «Añadir a pantalla de inicio».",
    modes: { gemGrab: "Atrapagemas", brawlBall: "Balón Brawl", soloShowdown: "Supervivencia individual", duoShowdown: "Supervivencia dúo", trioShowdown: "Supervivencia trío", heist: "Atraco", bounty: "Caza estelar", knockout: "Noqueo", hotZone: "Zona restringida", wipeout: "Aniquilación", duels: "Duelos", basketBrawl: "Baloncesto Brawl", volleyBrawl: "Voleibrawl", bossFight: "Jefe", bigGame: "Gran presa", roboRumble: "Robo Rumble", payload: "Carga", hunters: "Cazadores", brawlBall5V5: "Balón Brawl 5c5", knockout5V5: "Noqueo 5c5", gemGrab5V5: "Atrapagemas 5c5", wipeout5V5: "Aniquilación 5c5", tagTeam: "Tag Team", brawlArena: "Arena Brawl", airHockey: "Hockey" }
  },
  en: {
    welcomeT: "Enter your tag to see your stats", welcomeHelp: "It's on your in-game profile, under your name (starts with #). Right now you're looking at an example profile.", welB1: "Which brawler and map suit you right now", welB2: "Who you lose to and how many bots you get", welB3: "Your trophy progress day by day", demoTag: "example",
    followT: "Save your history", followTxt: "The game only shows your last 25 games. Turn this on and the app saves them every 20 minutes, so your analysis builds up weeks of data even when you're away.", followPriv: "Only public game data is stored. It's deleted if you don't visit for {d} days or if you turn it off.", followOn: "Turn on", followLater: "Not now", followIsOn: "History saving: on", followIsOnTxt: "The app saves your games every 20 minutes.", followOff: "Turn off and delete", followDone: "On: your games are saved from now on", followRemoved: "Off: your saved data is deleted at the next update", followErr: "Couldn't change it right now. Try again later.", followSince: "Saving since {d}",
    fewGames: "Only {n} games in this analysis: the game gives the last 25.", fewGamesOn: "Your games are being saved: in a few days the analysis will be much fuller.", fewGamesCta: "Turn on “Save your history” so the app keeps them.",
    staleT: "Data not updated for {h} h", staleTxt: "The official Brawl Stars API isn't responding right now. The site keeps working with the latest data and will catch up on its own.",
    appName: "Cup by Cup", tagline: "Cup by Cup", loading: "Loading…", noData: "No data yet", player: "Player",
    tabs: { hoy: "Today", perfil: "Profile", metas: "Goals", brawlers: "Brawlers", analisis: "Analysis", club: "Club", coleccion: "Collection", pros: "Pros", meta: "Meta", guias: "Guides", mapas: "Maps", historial: "History", ajustes: "Settings" },
    metaIntro: "Based on {g} games by the top {p} players worldwide over the last {d} days. Updates every ~2 h.", tierAuto: "Data-driven tier list", tierCurated: "Patch tier list",
    tierAutoNote: "Top players win almost every game, so look at the differences rather than the numbers. Ranked by adjusted win rate: a brawler with few games is pulled toward the average until there's more data. Only brawlers with {n}+ games are included. Each tag shows win rate · games.",
    forEvents: "Best picks for the current events", onMap: "on this map", onMode: "in this mode", noPicks: "Not enough pro games in this event yet (3 per brawler minimum).",
    mostPicked: "Most picked", mostPickedNote: "Share of the pros' games in which each brawler was picked.",
    guidesIntro: "Tips to push trophies and understand the game. Tap a title to open it.",
    openNewTab: "Open their profile in a new tab", myProfile: "My profile", myProfileNow: "Your saved profile is <b>{n}</b> ({t}). It's the one that opens every time.", myProfileNone: "You haven't saved your profile yet.",
    saveMine: "Save as my profile", myProfileHelp: "Tapping another player's name opens them in a new tab; your profile stays the same.", mineSaved: "Profile saved. The site will always open your stats.",
    rankedNow: "Ranked", bestEver: "best:", winsTotal: "total wins", winsSplit: "{s} solo · {d} duo · {t} 3v3", onStreak: "On a streak:", streakNow: "Current win streak", maxStreak: "max streak", sStreak: "Best streak",
    cBufG: "Gadget buffie", cBufS: "Star Power buffie", cBufH: "Hypercharge buffie", buffiesS: "Buffies",
    seeLess: "Show less", fav: "Save to favourites", unfav: "Remove from favourites", inFavs: "In favourites", favAdded: "{n} saved to favourites. You can now compare with them in Analysis.", favRemoved: "{n} removed from favourites.",
    copyTag: "Copy tag", level: "level", shareProfile: "Copy profile link", linkCopied: "Link copied: paste it anywhere.", bestTrophies: "best trophies",
    rankedTitle: "Ranked", seasonBest: "Season best", allTimeBest: "All-time best", noRanked: "No ranked data.", winsTitle: "Wins",
    topBrawlers: "Top brawlers", prestigeDist: "Prestige", noPrestige: "No prestige", streaksNow: "Current streaks", streaksMax: "Best streaks", powerDist: "Brawlers by power level",
    showImages: "Show game images", showImagesHelp: "Brawler icons, player icons and club badges (Brawlify public CDN, unmodified Supercell material).",
    more: "More", whatNow: "What should I play now?", whatNowSub: "Based on your games, your goals and what works for the pros in the current events.",
    whyMode: "You win {p}% in {m}", whyPro: "Pros win {p}% with them here", whyGoal: "{n} to {m}", whyQueue: "In your goal queue", whyStreak: "On a {n}-win streak", whyPower: "Power {n}: well equipped",
    noBrawler: "Can't find that brawler.", notUnlocked: "Not unlocked yet", descEn: "", toMilestone: "to {m}", abilities: "Abilities", owned: "Owned", notOwned: "Not owned",
    infoSoon: "Descriptions arrive with the next update (~2 h).", moreInfo: "More info on Brawlify", proUse: "Among the top players", proUseLine: "win rate over {n} pro games (7 days)", proNone: "The pros haven't used them this week.",
    bestMaps: "Best maps", yourGames: "Your games with them", yourGamesLine: "{n} saved games · {p}% wins", noGamesBr: "No games with them in the last 21 days.", brHistory: "Trophies day by day",
    histIntro: "Every time the site updates it saves a “snapshot” of your trophies; the last one of each day goes into your history. It shows how much you gain each day and how you and each brawler progress. It starts on day one and fills in over time.",
    hToday: "since yesterday", h7: "last 7 days", h30: "last 30 days", hBest: "your best day ({d})", hBestNone: "best day (no data yet)", hPerDay: "Trophies won or lost each day", hBrawler: "A brawler's progress", pickBrawler: "Pick a brawler", hBrawlerHelp: "Pick a brawler to see how their trophies changed.",
    clubWeek: "This week in the club", clubWeekSoon: "Member battles start being tracked with the next update (~2 h).", mvp: "MVP (most trophies)", mostActive: "Most active", bestWr: "Best win rate", clubWeekNote: "Updated every ~2 h with every member's battles from the last 7 days.",
    shareCard: "Create a share card", share: "Share", download: "Download image", close: "Close", unofficial: "Unofficial content, not affiliated with Supercell.",
    bufGd: "Extra upgrade for this brawler's gadget.", bufSd: "Extra upgrade for their Star Power.", bufHd: "Extra upgrade for their Hypercharge.", xNote: "The “x” values in descriptions change with the brawler's level.",
    mapsIntro: "{n} maps live right now. Tap one to see the best brawlers, your games and what you should play.", hLeft: "{h} h {m} min left", mLeft: "{m} min left", mapGone: "This map is no longer in the rotation.",
    mapBest: "Best brawlers here (pros)", onMapNote: "Top players' games on this map (7 days).", onModeNote: "Little data on this map: showing the whole mode.", forYou: "For you on this map", yourMapGames: "Your games on this map", noMapGames: "You haven't played this map in the last 21 days.",
    sub: { mapas: "In rotation", mapasall: "All maps", perfil: "Overview", historial: "History", brawlers: "List", coleccion: "Collection", meta: "Meta", guias: "Guides and tips" }, install2: "Install app", installed: "App installed.", legalLink: "Legal, privacy and sources",
    installTitle: "Install Cup by Cup", installIOS: "On iPhone or iPad: open this site in Safari, tap Share (the square with the arrow) and choose “Add to Home Screen”.", installOther: "Open the browser menu (⋮ or ⋯) and choose “Install app” or “Add to Home Screen”. If it isn't there, it may already be installed.",
    allMaps: "All maps", topClubs: "Top clubs", clubsSoon: "The club leaderboard arrives with the next update (~2 h).", myClub: "My club", requiredT: "trophies to join", clubWeekOnlyOwn: "The weekly summary is only available for clubs the site follows.",
    moreData: "More player info", fame: "Fame", recRobo: "Robo Rumble record", recBig: "Big Brawler record", champ: "Championship qualified", yes: "yes", no: "no", nameColor: "Name colour", brawlersMax: "Brawlers at power 11", trophiesAvg: "Average trophies per brawler",
    allOpt: "All", modeL: "Mode", mapL: "Map", clearF: "Clear filters", by_br: "By brawler", by_mode: "By mode", by_map: "By map",
    envL: "Environment", mapBest2: "Best brawlers here", srcPros: "Pros", srcCom: "Community", comMapNote: "Based on {n} games on this map collected by the app (pros, clubs and site players, 7 days).", comModeNote: "Little data on this map: using {n} games from the whole mode.", mapData: "Map data", proGamesMap: "Pro games on this map (7 days)", comGamesMap: "Games collected by the app (7 days)", pickTop: "Strongest brawler here", mapOnBrawlify: "View the map on Brawlify", mapDataNote: "The app's own stats, not official. They get better the more players use it.",
    sortHint: "Tap a header to sort (again to reverse).", missingS: "Missing",
    favEmpty: "No favourites yet. Tap the ☆ next to any player (rankings, your club, their profile… or your own) to follow them here and compare yourself in Analysis.",
    patchTitle: "Latest patch: who goes up and down", k_buff: "Buff", k_nerf: "Nerf", k_mix: "Change", trendTitle: "Trend among pros", trendSoon: "Trends will show once the site has a few days of saved data.", trendFew: "{n} days of data so far; the trend shows from 4.", goingUp: "▲ Played more", goingDown: "▼ Played less", trendNote: "Change in pick share among pros vs 4 days ago (7-day windows; pp = percentage points).", comTop: "Top winners in the community ({n} matches)", comTopNote: "Own stats from pro, club and site-player games (7 days, at least 30 games).",
    openMap: "Open the map", openBrawler: "Open the brawler page", streamsTitle: "Live streams", allStreams: "All Brawl Stars streams on Twitch", noLive: "No channel on your list is live right now.", followedChannels: "Channels you follow ({n} offline)", addChannel: "Add a Twitch channel (name or link)", streamsNote: "Live status is checked every few minutes (Twitch, via decapi.me). You can add any player's channel; on a pro's page you can link it to their profile.", liveNow: "Live", liveUnknown: "Couldn't check right now (retrying in a few minutes)", offline: "Offline", proNotFound: "This player couldn't be loaded.", fullProfile: "Full profile", proPlays: "What they play ({n} recent games)", proTopBrawlers: "Their highest-trophy brawlers", proTopSoon: "Available for the pros the site follows (updated every ~2 h).", linkStream: "Do they stream?", twitchUser: "Twitch username", save: "Save", saved: "Saved", linkStreamNote: "If you know this player streams on Twitch, enter their username and you'll see here and in Pros when they're live. Stored only on your device.", clubOfNone: "This player isn't in a club or it couldn't be checked.", allMapsT: "All maps", allMapsIntro: "Catalogue of {n} maps ({a} active) with mode, environment and when they were last seen.", searchMap: "Search map…", onlyActive: "Active only", nMaps: "{n} maps", inRotation: "In rotation", mapOff: "Retired", lastSeen: "Last seen: {d}", mapsSrc: "Map data: BrawlAPI (Brawlify) and the rotation history this site keeps.", notInRotation: "Not in rotation now", seeFullMap: "See full map", tagTeamNote: "“Tag Team” is the name Supercell's official API gives this event; neither Brawlify nor the wiki document its rules yet. Its maps are Duels maps and it uses that icon.", statsTitle: "Stats", lvl1: "Power 1", lvl11: "Power 11", mainAttack: "Attack", superL: "Super", rangeL: "Attack range", superRangeL: "Super range", reloadL: "Reload", speedL: "Speed", superChargeL: "Super charge per hit", hyperMultL: "Hypercharge charge rate", cooldownL: "Gadget cooldown", statsNote: "Base values from the", statsNote2: "Each level adds 10% of base health and damage (Power 11 = double Power 1). By default you see your brawler's level. Data from the", topWorldBr: "World's best with this brawler", topProsBr: "Pros who play it (7 days)", topProsBrNote: "Games and win rate of the top players the site follows.", topProsNone: "None of the pros the site follows played it this week.", rkSoon: "The per-brawler ranking arrives with the next update.", withBuffie: "With buffie", dN: "{n} days", tipMapBest: "Your best map: {m} ({p}% over {n} games).", tipMapWorst: "On {m} you only win {p}% ({n} games): check its page to see what pros play.", tipTilt: "After losing 2 in a row you only win {a}% (your average is {p}%). After two losses, take a short break or switch mode.", tipLowPower: "You play {b} a lot and it's Power {p}: getting it to 11 gives more health and damage (and you need it for Ranked).", tipFatigue: "In long sessions your win rate drops from {a}% to {z}% at the end. Shorter sessions work better.", tipBetter: "Your win rate is {d} points better than the previous {n} days. Keep it up!", tipWorse: "Your win rate is {d} points worse than the previous {n} days: check by mode and by brawler what changed.", tipHiddenMode: "In {m} you're at {p}% with few games ({n}): it could be a good mode to push.",
    newVersion: "A new version of Cup by Cup is available.", updateNow: "Update",
    evUnplayed: "{n} of {t} not played today",
    ptypeLbl: "Match type", pt_trophy: "Trophies", pt_ranked: "Ranked", pt_all: "All", ptn_trophy: "Trophy-road matches. Pros often play them with low-trophy brawlers, so their win rates look very high.", ptn_ranked: "Ranked matches: with picks and bans, the most competitive meta. Fewer games, so win rates can swing more.", ptn_all: "All matches together (trophies, ranked, friendly and tournaments).", ptypeEmpty: "No matches of this type recorded this week yet.",
    ttTitle: "What is Tag Team?", fmt1v1: "1 vs 1", fmtSolo: "{n} players, free-for-all", fmtTeams: "{x} teams of {y}", ttFormat: "Based on the matches this site recorded, it's played as {f} ({n} matches).", ttNoData: "Once the site records matches of this event, its format (teams and players) will show here.",
    langT: "Language",
    srcCom2: "Community", tierComNote: "Based on {g} recent community matches (all 6 brawlers of each match count). At least {n} appearances; win rate is pulled toward the average when data is thin.", updatedOn: "updated {d}", mayBeOld: "may be outdated", patchAge: "Released {n} days ago. If another balance change came out since, this may be out of date.",
    comUseLine: "win rate in the community · {n} matches · appears in {p}% of matches",
    srcStatus: "Data source status", srcStatusNote: "If a source fails, the site keeps using the last data saved from it. Key images have their own copy in case Brawlify is down.", lastOk: "working · {a}", lastErr: "last failure {a}", agoM: "{n} min ago", agoH: "{n} h ago", daysAgo: "{n} days ago", crawlInfo: "{p} players queued, {m} new matches last pass",
    howShort: "First time? How it works", howT: "Cup by Cup in 30 seconds", how1t: "1. Enter your tag", how1: "At the top, with the magnifier (or in Settings). It's in your in-game profile and starts with #.", how2t: "2. Set goals", how2: "In Goals set trophy targets per brawler or for all, and see how many games you need.", how3t: "3. See what to play", how3: "Today suggests a brawler and map based on your games, your goals and what works in current events.", how4t: "4. Explore", how4: "Tap any brawler, map, player or club to open its page. Meta shows what's strongest right now.", gotIt: "Got it",
    rivT: "Your opponents", rivSoon: "From today the site saves who you play with and against. Once you have new games you'll see your opponents' level, your counters and your best teammates here.", rivIntro: "Based on {n} games with opponent data (saved since December 11, 2026).", rivTrophy: "Opponents' trophies", rivPower: "Power level", rivRanked: "Ranked: lobby rank", rivals: "Opponents", rivStronger: "More trophies", rivEven: "Even", rivWeaker: "Fewer trophies", rivTrophyNote: "Average brawler trophies of your opponents vs yours (±15% counts as even).", rivOutPw: "They out-level you", rivEvenPw: "Same level", rivUpPw: "You out-level them", rivPowerNote: "Average power level of enemy brawlers vs yours (half a level or more).", rivHigherR: "Higher rank", rivSameR: "Same rank", rivLowerR: "Lower rank", rivRankedNote: "The API doesn't give each player's Elo, only their rank; this is the lobby average.", rivHard: "Who you lose to most", rivEasy: "Who you beat most", rivMates: "Best teammates", rivCountersNote: "Win rate in team games with that brawler on the enemy team or on yours (at least {n} games).", lobbyVs: "opponents ~{t} trophies · lvl {p}",
    cntT: "{b} counters", cntBad: "Struggles against", cntGood: "Beats", cntNote: "Win rate in community team matches (last {d} days, no bots), pulled toward 50% when data is thin. The small number is how many matchups there are.", botsT: "Bots", botsLine: "There were bots in {p}% of your games ({r}% of your opponents); in Showdown, in {sd}%.", botsWr: "You win {a}% with bots and {b}% without.", botsHow: "A bot is an account with no real profile: it doesn't exist, or it's level 1 with 0 trophies and no battle log. Most are named “Brawler”, but in low trophies (under ~800) there are also bots with other names, like Telegram channel ads. The site checks every “Brawler” profile and every player in your games in lobbies under 1,000 trophies. Nobody is judged by how they play: only whether the account is real. Bots are left out of level averages and counters.", tipsT: "Tips", tipPwH: "You're being out-levelled", tipPwB: "With {b} you often face higher-level brawlers ({n} games) and win {p}%, vs {e}% when levels are even. Upgrading or gearing it is what would help most.", tipCntH: "Against {e}", tipCntYes: "With {b} you only win {p}% against {e} ({n} games). The community confirms it: {b} wins {c}% of {cn} matchups.", tipCntNo: "With {b} you win {p}% against {e} ({n} games), but in the community {b} wins {c}% ({cn} matchups): it's probably the map, your team or bad luck, not a counter.", tipAlt: "Better against it and you own them: {l}.", tipBanH: "Ban suggestion for Ranked", tipBanB: "Against {e} you only win {p}% in Ranked ({n} games). If you get a ban, it's a good candidate.",
    noBotsBtn: "No games with bots", noBotsOn: "Showing only games against real players ({n}). They can be told apart since December 11, 2026.", noBotsOff: "Includes games with bots (they still count for your trophies).",
    patchDays: "{n} days ago", patchSrc: "full notes", patchEnNote: "", patchAuto: "Updates by itself when the Brawl Stars Wiki publishes a new patch.", effMeasured: "Community: {a}% → {b}% ({d} pp)", effNow: "Currently wins {b}% in the community", effNote: "The effect compares its community win rate the week before the patch with the latest week.", effWait: "The measured effect shows once there is a week of data before and after a patch.",
    checking: "Checking for new data…", live: "Live", refLive: "Live data: updated just now.", liveFail: "Couldn't reach the live server. Showing the last saved data.",
    viewing: "You're viewing {n}", useAsMine: "Use as my profile", backToMine: "Back to my profile", nowMine: "This is now your profile on this device.",
    findT: "Look up a player", findHelp: "Type a player tag (it's on their in-game profile and starts with #).", tag: "Tag", see: "View", badTag: "That tag isn't valid: it starts with # and only uses 0 2 8 9 P Y L Q G R J C U V.",
    tagNotFound: "No player has that tag. Check it on the in-game profile.", needApi: "To view players who aren't on the site, switch on the live server (see the repository guide).", enterTagFirst: "Type your tag to get started.",
    clickNeedsApi: "Switch on the live server to open any member's profile.",
    refresh: "Refresh", refNew: "Fresh data loaded.", refSame: "You're up to date. GitHub fetches new data every ~20 min (next in ~{n} min).",
    noClub: "You're not in a club.", clubSoon: "Club data will arrive with the next update (~20 min).", clubTrophies: "club trophies", members: "Members", yourPos: "your rank", avgMember: "average per member",
    clubTopToday: "Today's top climber is {n}: {v} trophies.", sTrophies: "By trophies", sWeek: "Most gained this week", sRole: "By role", role: "Role", trophiesCap: "Trophies", week: "week",
    rPres: "President", rVice: "Vice President", rSenior: "Senior", rMember: "Member", clubNote: "“Today” and “week” come from the daily snapshots the site saves, so they fill in over the days.", required: "required trophies: {n}",
    progress: "Progress", cBrawlers: "Brawlers unlocked", cPower11: "At power 11", cSkin: "With skin (750+)", cP1: "Prestige 1+", cP2: "Prestige 2+", cGadgets: "Gadgets", cStar: "Star Powers", cHyper: "Hypercharges", cGears: "Gears",
    itemsSoon: "Gadgets, Star Powers and Gears will show up after the next update.", missingBr: "You're missing {n}:", allBrawlers: "You have every brawler!",
    myCollect: "My collectibles", collectNote: "The API doesn't share skins, pins or titles: note here how many you have and how many exist.", have: "Have", total: "total", addCollect: "Add a collectible (e.g. “Colt skins”)",
    col: { skins: "Skins", pins: "Pins", icons: "Player icons", sprays: "Sprays", titles: "Titles" },
    pending: "What each brawler is missing", showAll: "Show all", gadgetsS: "Gadgets", starS: "Star", hyperS: "Hyper", gearsS: "Gears", allDone: "You've got everything!",
    prosSoon: "Rankings and pros will arrive with the next update.", follow: "Follow", following: "Your favourites", plays: "plays", noProBattles: "No saved battles: only the top-ranked players' battles are downloaded.",
    rankings: "Leaderboard", searchPro: "Search by name", global: "Global", country: "Country ({c})", rankNote: "Top 200 players worldwide and in your country. Tap ★ to follow someone and compare with them in Analysis.",
    proPicks: "What the pros play", allModes: "All modes", picksNote: "Most picked brawlers by the top {n} ranked players over the last 3 days, with win rate. Updates every ~2 h.",
    foot: "Non-commercial fan-made site. Data refreshes every ~20 minutes.",
    updNow: "Updated just now", updMin: "Updated {n} min ago", updH: "Updated {n} h ago",
    warn: "Last update warning: ", demo: "Demo mode: made-up players and battles. Your goals and tasks are still saved in this browser.",
    empty: "No data yet. Follow the setup guide and run the “Actualizar datos y publicar” action.",
    trophies: "trophies", club: "club",
    dayStarts: "Your day starts at {h} (change it in Settings).", winsToday: "wins today", trophiesToday: "trophies today", gamesToday: "games today", tasksLeft: "tasks left",
    tasks: "Daily tasks", addTask: "Add a task (e.g. “Colt quest”)", newTask: "New task", add: "Add", remove: "Remove",
    tasksNote: "The game doesn't share quests or rewards through its API, so you tick this list yourself. It resets every day.",
    events: "Live events", ends: "ends", playedToday: "Played today", notPlayed: "Not played", noRotation: "No event rotation downloaded yet.",
    lastGames: "Recent battles", place: "rank", win: "Win", loss: "Loss", noGames: "No battles saved yet.",
    chk: { d0: "Daily quests", d1: "Daily win rewards", d2: "Brawl Pass rewards", d3: "Free shop gift", d4: "Special events" },
    currentGoal: "Current goal", pickOne: "Pick a brawler", pickHint: "Tap “Goal” in the Brawlers tab or add one of the closest ones.",
    trophiesLeft: "trophies to go", sdGames: "Showdown games", games: "games",
    totalTrophies: "total trophies", totalPrestige: "total prestige", withSkin: "with skin (750+)", allTo750: "games to get everyone to 750",
    queue: "Goal queue", queueEmpty: "Queue is empty.", queueNote: "When a brawler reaches its goal it leaves the queue on the next update.", up: "Move up",
    closest: "Closest to a milestone", left: "{n} to {m}", toQueue: "+ Queue",
    seeMore: "Show {n} more", goalCount: "{n} brawlers have their own goal · {g} Showdown games to reach them all.", bulkDone: "Done: {v}-trophy goal set for {n} brawlers. You'll see it in “Closest to a milestone” and the Brawlers tab.", bulkNone: "No brawler is below {v}: try a higher number.", goalsCleared: "Goals cleared.",
    allGoal: "Goal for everyone", allGoalLbl: "Set a goal for every brawler below", apply: "Apply", clearGoals: "Clear all goals",
    avgLine: "Average trophies per Showdown game: <b>{v}</b> {src}.", avgReal: "(from your last {n} games)", avgDef: "(default until you have games)", avgYours: " · using yours: {v}",
    ms: { 500: "emotes", 750: "skin", p: "Prestige {n}" },
    search: "Search brawler", sort: "Sort", fAll: "All", fU750: "No skin (<750)", fU1000: "750–999", fP: "Prestige", fGoal: "With goal",
    sClose: "Closest to milestone", sLow: "Fewest trophies", sHigh: "Most trophies", sToday: "Most gained today", sAz: "A–Z",
    skin: "Skin ✓", power: "Power", best: "best", today: "today", myGoal: "My goal", auto: "auto", inQueue: "Queued", goal: "Goal", noMatch: "Nothing matches this filter.",
    analysis: "Analysis", period: "Period", d7: "7 days", dAll: "All ({n} days)",
    winRate: "win rate", avgTc: "trophies per game", gamesN: "games", bestBrawler: "best brawler",
    byMode: "By mode", byBrawler: "By brawler", sdPlaces: "Showdown placements", byHour: "By time of day", perDay: "Trophies won or lost per day",
    tips: "How to improve", noTips: "Play a few more games and tips based on your data will show up here.",
    tipBestMode: "Your best mode is <b>{m}</b>: you win {p}% of games.", tipWorstMode: "You only win {p}% in <b>{m}</b>: practise it or skip it while pushing.",
    tipBadBrawler: "With <b>{b}</b> you lose {v} trophies per game on average. Try another brawler in those modes.", tipGoodBrawler: "<b>{b}</b> is your most profitable brawler: {v} trophies per game.",
    tipHour: "You play best between <b>{h}</b> ({p}% wins).", tipTop4: "In Solo Showdown you finish top 4 in {p}% of games.",
    brawler: "Brawler", wl: "W–L", net: "Trophies", noBattles: "No battles in this period.", minGames: "Only modes and brawlers with 3+ games are shown.",
    solo: "Solo", duo: "Duo", times: "times",
    compare: "Compare with", compareTitle: "Compare", compareNone: "Save players as favourites (☆ next to their name in Club, Pros or on their profile) to compare with them here.", you: "You", metric: "Stat",
    gamesPerDay: "games per day", top4: "Showdown top 4", favMode: "favourite mode", mostPlayed: "most played brawler",
    history: "History", histEmpty: "History starts filling up from the first day the site runs.", perDayTotal: "Total trophies per day",
    lastDays: "Recent days", day: "Day", change: "Change", weekTop: "Biggest gains this week", notEnough: "Not enough history yet.", comeBack: "Come back tomorrow to see the line",
    settings: "Settings", resetHour: "Time your game day starts", resetHelp: "Set the time daily quests reset where you live. Today's wins, events and the task list use it.",
    avgSet: "Trophies per Showdown game", automatic: "automatic", avgHelp: "Leave empty to use the real average from your saved games.",
    backup: "Backup of your goals and tasks", backupHelp: "Copy it, paste it on another phone or computer, then tap “Import”.",
    copy: "Copy", import: "Import", resetTasks: "Restore default tasks", copied: "Copied.", copyFail: "Couldn't copy: select the text and copy it by hand.",
    imported: "Imported.", badBackup: "That text isn't a valid backup.", tasksRestored: "Tasks restored.",
    install: "To install it as an app: on Android (Chrome) menu ⋮ → “Install app”. On iPhone (Safari) Share → “Add to Home Screen”.",
    modes: { gemGrab: "Gem Grab", brawlBall: "Brawl Ball", soloShowdown: "Solo Showdown", duoShowdown: "Duo Showdown", trioShowdown: "Trio Showdown", heist: "Heist", bounty: "Bounty", knockout: "Knockout", hotZone: "Hot Zone", wipeout: "Wipeout", duels: "Duels", basketBrawl: "Basket Brawl", volleyBrawl: "Volley Brawl", bossFight: "Boss Fight", bigGame: "Big Game", roboRumble: "Robo Rumble", payload: "Payload", hunters: "Hunters", brawlBall5V5: "Brawl Ball 5v5", knockout5V5: "Knockout 5v5", gemGrab5V5: "Gem Grab 5v5", wipeout5V5: "Wipeout 5v5", tagTeam: "Tag Team", brawlArena: "Brawl Arena", airHockey: "Air Hockey" }
  }
};
const t = (k, o = {}) => { let s = k.split(".").reduce((a, p) => a?.[p], I18N[L()]) ?? k.split(".").reduce((a, p) => a?.[p], I18N.es) ?? k; for (const [a, b] of Object.entries(o)) s = String(s).replaceAll("{" + a + "}", b); return s; };
const fmt = n => Number(n || 0).toLocaleString(loc());
const fmt1 = n => Number(n || 0).toLocaleString(loc(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const sign = n => (n > 0 ? "+" : n < 0 ? "−" : "±") + fmt(Math.abs(n));
const sign1 = n => (n > 0 ? "+" : n < 0 ? "−" : "±") + fmt1(Math.abs(n));
const modeName = m => t("modes")[m] || String(m || "Event").replace(/(\d+)V(\d+)/g, " $1v$2").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
const LEAGUES = { es: { BRONZE: "Bronce", SILVER: "Plata", GOLD: "Oro", DIAMOND: "Diamante", MYTHIC: "Mítico", LEGENDARY: "Legendario", MASTERS: "Maestros", MASTER: "Maestro", PRO: "Pro" }, en: { BRONZE: "Bronze", SILVER: "Silver", GOLD: "Gold", DIAMOND: "Diamond", MYTHIC: "Mythic", LEGENDARY: "Legendary", MASTERS: "Masters", MASTER: "Master", PRO: "Pro" } };
const league = n => { if (!n) return "—"; const [w, ...r] = String(n).trim().split(/\s+/); return [(LEAGUES[L()][w.toUpperCase()] || pretty(w)), ...r].join(" "); };
const whenTxt = d => d.toLocaleString(loc(), { weekday: "short", hour: "2-digit", minute: "2-digit" });

// ───────── imágenes del juego (CDN público de Brawlify, sin modificar) ─────────
const CDN = "https://cdn.brawlify.com";
const imgs = () => settings.images !== false;
const MIRROR = /^(brawlers\/borderless|game-modes\/regular|ranked\/regular|ranked\/tiered)\//;
const img = (path, size, cls = "") => imgs() ? `<img class="gi ${cls}" src="${CDN}/${path}" width="${size}" height="${size}" loading="lazy" decoding="async" alt="" onerror="${MIRROR.test(path) ? `if(!this.dataset.m){this.dataset.m=1;this.src='data/img/${path}'}else this.remove()` : "this.remove()"}">` : "";
let ID_BY_NAME = {};
const brId = x => x?.id ?? ID_BY_NAME[String(x?.name || x || "").toUpperCase()];
const ENV = { bbarena: "Estadio de Balón Brawl", airhockey: "Hockey", mine: "Mina", grassfield: "Pradera", scrapyard: "Desguace", hub: "Ciudad", rooftop: "Azotea", deathmatch5v5: "Arena 5c5" };
const ENV_EN = { bbarena: "Brawl Ball stadium", airhockey: "Air hockey", deathmatch5v5: "5v5 arena" };
const envName = e => { if (!e) return ""; const k = String(e).toLowerCase(); if (L() === "en" && ENV_EN[k]) return ENV_EN[k]; if (L() === "es" && ENV[k]) return ENV[k]; const x = k.replace(/showdown/g, "").replace(/hw$/, " (Halloween)").replace(/island/, " island").replace(/^windstock/, "Windstock"); return x.charAt(0).toUpperCase() + x.slice(1); };
const leagueImg = (rk, size = 48, best = false) => { const n = best ? rk?.bestRank : rk?.rank, nm = best ? rk?.bestName : rk?.name; if (!imgs() || !nm) return ""; const word = String(nm).trim().split(/\s+/)[0].toLowerCase(); const reg = `${CDN}/ranked/regular/${word.charAt(0).toUpperCase() + word.slice(1)}.png`; return n ? `<img class="gi lgi" src="${CDN}/ranked/tiered/${58000000 + n - 1}.png" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.onerror=()=>this.remove();this.src='${reg}'">` : `<img class="gi lgi" src="${reg}" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.remove()">`; };
const brN = (x, inner) => brLink(typeof x === "string" ? { name: x } : x, inner);
const brImg = (x, size = 40) => { const id = brId(x); return id ? img(`brawlers/borderless/${id}.png`, size, "br") : ""; };
const pIcon = (id, size = 36) => id ? img(`profile-icons/regular/${id}.png`, size, "pi") : "";
const clubBadge = (id, size = 44) => id ? img(`club-badges/regular/${id}.png`, size, "cb") : "";

// ───────── estado ─────────
let meta = null, rotation = [], P = null, battles = [], hist = { days: {} }, my = null;
let filter = "all", search = "", sortBy = "close", cmpTag = null, closeN = 6, bulkMsg = "", bulkV = 1000;
const others = {};
const DEFAULT_CHECK = ["d0", "d1", "d2", "d3", "d4"].map(id => ({ id }));
const chkText = c => c.text || t("chk." + c.id);
const myKey = () => "mc:" + (cur() || P?.tag || "x");
function loadMy() {
  my = { goals: {}, queue: [], checklist: DEFAULT_CHECK, done: {}, ...ls.get(myKey(), {}) };
  // las tareas por defecto guardadas por la versión anterior pasan a traducirse solas
  my.checklist = my.checklist.map(c => /^d\d$/.test(c.id) ? { id: c.id } : c);
}
const saveMy = () => ls.set(myKey(), my);
const saveSettings = () => ls.set("mc:settings", settings);
async function getJSON(path) { const r = await fetch(path + "?v=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw new Error(path + " " + r.status); return r.json(); }

// ───────── día de juego y victorias ─────────
function dayStart() { const now = new Date(), d = new Date(now); d.setHours(+rh() || 0, 0, 0, 0); if (now < d) d.setDate(d.getDate() - 1); return d; }
const dayKey = () => localKey(dayStart());
const todayBattles = () => { const s = dayStart().getTime(); return battles.filter(b => parseBT(b.t).getTime() >= s); };
function isWin(b) {
  if (b.result === "victory") return true;
  if (b.result === "defeat" || b.result === "draw") return false;
  if (b.rank != null) { const m = b.mode || b.ev?.mode || ""; return /solo/i.test(m) ? b.rank <= 4 : b.rank <= 2; }
  return (b.tc || 0) > 0;
}
const modeOf = b => b.mode || b.ev?.mode || "unknown";

// ───────── metas y prestigios ─────────
const nextMs = tr => tr < 500 ? 500 : tr < 750 ? 750 : (Math.floor(tr / 1000) + 1) * 1000;
const prevMs = m => m === 500 ? 0 : m === 750 ? 500 : m === 1000 ? 750 : m - 1000;
const msName = m => m === 500 ? t("ms.500") : m === 750 ? t("ms.750") : t("ms.p", { n: m / 1000 });
const prest = tr => Math.floor(tr / 1000);
const goalOf = b => { const g = my.goals[b.id]; return g && g > b.trophies ? g : null; };
const target = b => goalOf(b) || nextMs(b.trophies);
function sdAvg(list = battles) {
  const sd = list.filter(b => isShowdown(modeOf(b)) && typeof b.tc === "number");
  return sd.length ? { v: sd.reduce((s, b) => s + b.tc, 0) / sd.length, n: sd.length } : { v: 6, n: 0 };
}
const avg = () => settings.avg > 0 ? +settings.avg : sdAvg().v;
const games = r => { const a = avg(); return a > 0 ? "~" + fmt(Math.ceil(Math.max(0, r) / a)) : "—"; };
const brawlers = () => (P?.brawlers || []).map(b => ({ ...b, nice: pretty(b.name) }));
const byId = id => brawlers().find(b => String(b.id) === String(id));
function pct(b) { const tg = target(b), from = goalOf(b) ? Math.min(prevMs(nextMs(b.trophies)), b.trophies) : prevMs(tg); return Math.max(0, Math.min(100, (b.trophies - from) / Math.max(1, tg - from) * 100)); }
function deltaToday(b) {
  const days = Object.keys(hist.days).sort(), today = localKey(new Date());
  const prev = days.filter(d => d < today).pop();
  return prev && hist.days[prev].b?.[b.id] != null ? b.trophies - hist.days[prev].b[b.id] : null;
}

// ───────── buscar jugador por tag ─────────
const findBox = (welcome = false) => `<form class="box findf${welcome ? " welcome" : ""}" id="findForm"${welcome ? ' data-welcome="1"' : ""}>${welcome ? `<button type="button" class="x" id="welcomeX" aria-label="${t("remove")}">✕</button>` : ""}<h3>${welcome ? t("welcomeT") : t("findT")}</h3>${welcome ? `<ul class="welb"><li>${ui("bolt", 22)}${t("welB1")}</li><li>${ui("down", 22)}${t("welB2")}</li><li>${ui("trophy", 22)}${t("welB3")}</li></ul>` : ""}<p class="muted small">${welcome ? t("welcomeHelp") : t("findHelp")}</p>
  <div class="addrow"><input id="findTag" placeholder="#2VQRL22VL8" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="${t("tag")}"><button class="pri">${t("see")}</button></div><p class="err" id="findErr" role="alert"></p></form>`;

// ───────── iconos propios de la app (mismo estilo que las guías) ─────────
const UI_G = {
  trophy: ['#ffc21a', '<path d="M8 5h8v4a4 4 0 0 1-8 0z"/><path d="M8 7H5.5a2.5 2.5 0 0 0 2.6 3.2M16 7h2.5a2.5 2.5 0 0 1-2.6 3.2M12 13v3M9 19h6M10 16h4"/>'],
  bolt: ['#7a3cff', '<path d="M13 3.5 6.5 13h5l-1 7.5 7-9.5h-5z" fill="#ffc21a" stroke="#141b3a"/>', 1],
  rank: ['#2fa8ff', '<path d="M12 3l6 2.5v5c0 4-2.7 6.7-6 8-3.3-1.3-6-4-6-8v-5z"/><path d="M12 8l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#fff" stroke="none"/>'],
  down: ['#ff3d7f', '<path d="M5 7l5 5 3-3 6 6"/><path d="M14 15h5v-5"/>'],
  up: ['#1fbf75', '<path d="M5 17l5-5 3 3 6-6"/><path d="M14 9h5v5"/>'],
  mates: ['#1fbf75', '<circle cx="9" cy="9" r="2.6"/><circle cx="15.5" cy="9.5" r="2.2"/><path d="M4.5 18c.6-3 2.4-4.5 4.5-4.5s3.9 1.5 4.5 4.5M13.5 14.2c.6-.5 1.3-.7 2-.7 1.8 0 3.3 1.3 3.8 4"/>'],
  bot: ['#5a5f7a', '<rect x="6" y="8" width="12" height="10" rx="3"/><path d="M12 5v3M9.5 12.5h.01M14.5 12.5h.01M10 15.5h4"/><circle cx="12" cy="4.5" r="1" fill="#fff"/>'],
  tip: ['#ffc21a', '<path d="M9 17h6M10 20h4M12 4a5 5 0 0 0-3 9c.6.5 1 1.2 1 2h4c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z"/>'],
  luck: ['#2fa8ff', '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9.5 9.5h.01M14.5 14.5h.01M14.5 9.5h.01M9.5 14.5h.01M12 12h.01" stroke-width="2.6"/>'],
  ban: ['#e5484d', '<circle cx="12" cy="12" r="6.5"/><path d="M7.5 7.5l9 9"/>'],
  fire: ['#ff8a1f', '<path d="M12 4c.5 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.8 1-3 2-3.8.2 1.4.8 2.3 1.8 2.8C11 9.5 11 6.5 12 4z"/>'],
  heart: ['#1fbf75', '<path d="M12 18s-6-3.6-6-8a3.2 3.2 0 0 1 6-1.6A3.2 3.2 0 0 1 18 10c0 4.4-6 8-6 8z"/>'],
  sword: ['#ff3d7f', '<path d="M6 18l8.5-8.5M14 5h5v5L10 19l-3-3z"/><path d="M5 15l4 4"/>'],
  star: ['#ffc21a', '<path d="M12 4.5l2.3 4.6 5 .7-3.6 3.5.9 5-4.6-2.4-4.6 2.4.9-5L4.7 9.8l5-.7z" fill="#fff" stroke="#141b3a"/>', 1],
  target: ['#2fa8ff', '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>'],
  clock: ['#7a3cff', '<circle cx="12" cy="12" r="6.5"/><path d="M12 8.5V12l2.5 1.8"/>'],
  speed: ['#1fbf75', '<path d="M5 15h9l3-4h2M7 11h5M4 19h14"/><path d="M14 15l1-6"/>'],
  wrench: ['#5a5f7a', '<path d="M15 5a4 4 0 0 0-4.6 5.2L5 15.6 8.4 19l5.4-5.4A4 4 0 0 0 19 9l-2.5 2.5-2.6-.9-.9-2.6z"/>'],
  hyper: ['#7a3cff', '<path d="M12 4.5l5.5 3.2v6.6L12 17.5l-5.5-3.2V7.7z"/><path d="M12.6 8 10 12.2h2.6l-1 3.4 2.8-4.4h-2.6z" fill="#ffc21a" stroke="none"/>'],
  live: ['#e5484d', '<circle cx="12" cy="12" r="3" fill="#fff" stroke="none"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9"/>'],
  hello: ['#ffc21a', '<path d="M8 13V7.5a1.3 1.3 0 0 1 2.6 0V12M10.6 11V6a1.3 1.3 0 0 1 2.6 0v5M13.2 11V7a1.3 1.3 0 0 1 2.6 0v6c0 3-2 5.5-5 5.5-2.2 0-3.6-1.3-4.6-3l-1.6-2.8a1.2 1.2 0 0 1 2-1.3L8 13"/>']
};
// Iconos del juego (Brawl Stars Wiki, copia propia en data/img/ui). Los blancos van sobre una ficha oscura, como en el juego.
const UI_IMG = { trophy: "trophy", bolt: "power", rank: "rank", ban: "rank", down: "hard", up: "easy", mates: "mates", bot: "bot", tip: "tip2", hello: "help", luck: "luck", fire: "fire", heart: "health", sword: "damage", star: "super", target: "range", clock: "reload", speed: "speed", wrench: "gadget", hyper: "hyper2", starpow: "star", supercharge: "supercharge", record: "record" };
const UI_WHITE = new Set(["help", "easy", "fire", "health", "damage", "super", "range", "reload", "speed", "gadget", "supercharge"]);
const ui = (k, size = 20) => {
  const f = UI_IMG[k];
  if (f && imgs()) return `<span class="uimg${UI_WHITE.has(f) ? " dark" : ""}" style="width:${size}px;height:${size}px"><img src="data/img/ui/${f}.png" alt="" width="${size}" height="${size}" loading="lazy" onerror="this.parentNode.replaceWith(document.createRange().createContextualFragment(uiSvg('${k}', ${size})))"></span>`;
  return uiSvg(k, size);
};
const uiSvg = (k, size = 20) => { const g = UI_G[k]; if (!g) return ""; return `<svg class="uico" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="${g[0]}"/><g fill="none" stroke="${g[2] ? "#141b3a" : "#fff"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${g[1]}</g></svg>`; };
