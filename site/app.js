{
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
    checking: "Buscando datos nuevos…", live: "En directo", refLive: "Datos en directo: actualizados ahora mismo.", liveFail: "No se pudo conectar con el servidor en directo. Mostrando los últimos datos guardados.",
    viewing: "Estás viendo a {n}", useAsMine: "Usar como mi perfil", backToMine: "Volver a mi perfil", nowMine: "Ahora este es tu perfil en este dispositivo.",
    welcomeT: "¿Quieres ver tus datos?", findT: "Ver un jugador", findHelp: "Escribe el tag de un jugador (lo ves en su perfil del juego, empieza por #).", tag: "Tag", see: "Ver", badTag: "Ese tag no es válido: debe empezar por # y llevar solo los caracteres 0 2 8 9 P Y L Q G R J C U V.",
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
    checking: "Checking for new data…", live: "Live", refLive: "Live data: updated just now.", liveFail: "Couldn't reach the live server. Showing the last saved data.",
    viewing: "You're viewing {n}", useAsMine: "Use as my profile", backToMine: "Back to my profile", nowMine: "This is now your profile on this device.",
    welcomeT: "Want to see your own stats?", findT: "Look up a player", findHelp: "Type a player tag (it's on their in-game profile and starts with #).", tag: "Tag", see: "View", badTag: "That tag isn't valid: it starts with # and only uses 0 2 8 9 P Y L Q G R J C U V.",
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
const when = d => d.toLocaleString(loc(), { weekday: "short", hour: "2-digit", minute: "2-digit" });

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
const findBox = (welcome = false) => `<form class="box findf" id="findForm">${welcome ? `<button type="button" class="x" id="welcomeX" aria-label="${t("remove")}">✕</button>` : ""}<h3>${welcome ? t("welcomeT") : t("findT")}</h3><p class="muted small">${t("findHelp")}</p>
  <div class="addrow"><input id="findTag" placeholder="#2VQRL22VL8" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="${t("tag")}"><button class="pri">${t("see")}</button></div><p class="err" id="findErr" role="alert"></p></form>`;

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
    </div>${hot.length ? `<p class="hotline">🔥 ${t("onStreak")} ${hot.map(b => `${brLink(b, `<b>${esc(b.nice)}</b>`)} ${b.streak}`).join(" · ")}</p>` : ""}</div>` : "";
  const mapsInfo = got("maps", "data/maps.json", {}) || {};
  const updM = meta?.updatedAt ? Math.round((Date.now() - new Date(meta.updatedAt)) / 60000) : null;
  const evN = settings.evN || 5, unplayed = evs.filter(e => !e.done).length;
  return `${!settings.welcomed && !viewTag ? findBox(true) : ""}<div class="row" style="align-items:center"><h2 style="margin:0">${t("tabs.hoy")}</h2><button class="howbtn${settings.howSeen ? "" : " new"}" id="howBtn">${settings.howSeen ? "?" : "👋 " + t("howShort")}</button></div><p class="sub">${esc(t("dayStarts", { h: String(rh()).padStart(2, "0") + ":00" }))}${liveAt ? " · ● " + t("live") : updM != null ? " · " + (updM < 1 ? t("updNow") : updM < 60 ? t("updMin", { n: updM }) : t("updH", { n: Math.round(updM / 60) })) : ""}</p>
  <div class="stats">
    <div class="st hl"><b>${wins}</b><span>${t("winsToday")}</span></div>
    <div class="st"><b class="${tc > 0 ? "up" : tc < 0 ? "down" : ""}">${sign(tc)}</b><span>${t("trophiesToday")}</span></div>
    <div class="st"><b>${tb.length}</b><span>${t("gamesToday")}</span></div>
    <div class="st"><b>${left}</b><span>${t("tasksLeft")}</span></div>
  </div>
  ${hot.length ? `<p class="hotline">🔥 ${t("onStreak")} ${hot.map(b => `${brLink(b, `<b>${esc(b.nice)}</b>`)} ${b.streak}`).join(" · ")}</p>` : ""}
  ${play}
  <div class="cols">
    <div>
      <div class="box"><h3>${t("tasks")}</h3>
        <ul class="check">${my.checklist.map(c => `<li class="${done.has(c.id) ? "done" : ""}"><input type="checkbox" id="c-${esc(c.id)}" data-chk="${esc(c.id)}" ${done.has(c.id) ? "checked" : ""}><span><label for="c-${esc(c.id)}">${esc(chkText(c))}</label></span><button data-delchk="${esc(c.id)}" aria-label="${t("remove")}">✕</button></li>`).join("")}</ul>
        <form class="addrow" id="addchk"><input id="chktxt" placeholder="${esc(t("addTask"))}" aria-label="${esc(t("newTask"))}"><button class="pri">${t("add")}</button></form>
        <p class="muted small">${t("tasksNote")}</p>
      </div>
      <div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("events")}</h3><span class="muted small">${t("evUnplayed", { n: unplayed, t: evs.length })}</span></div>
        ${evs.length ? `<ul class="evl">${evs.slice(0, evN).map(e => `<li><a class="evrow" href="#map-${esc(e.ev.id)}" style="--mc:${esc(modeMeta(e.ev.mode)?.color || "#ffc21a")}">
          <span class="evthumb">${mapImg(e.ev.id)}</span>
          <span class="evtxt"><b class="bn">${modeIcon(e.ev.mode, 22)}<span>${esc(mapNm(e.ev.map || ""))}</span></b><small class="muted">${esc(modeName(e.ev.mode))}${mapsInfo[e.ev.id]?.env ? " · " + esc(envName(mapsInfo[e.ev.id].env)) : ""} · ${esc(timeLeft(e))}</small></span>
          <span class="pill ${e.done ? "si" : "no"}">${e.done ? t("playedToday") : t("notPlayed")}</span></a></li>`).join("")}</ul><div class="morebar">${evs.length > evN ? `<button data-evn="${evs.length}">${t("seeMore", { n: evs.length - evN })}</button>` : ""}${evN > 5 ? `<button data-evn="5">${t("seeLess")}</button>` : ""}<a class="small" href="#mapas" style="align-self:center">${t("allMaps")} →</a></div>` : `<p class="muted">${t("noRotation")}</p>`}
      </div>
    </div>
    <div class="box"><h3>${t("lastGames")}</h3>
      ${battles.length ? `<ul class="ev">${battles.slice(0, lastN).map(b => `<li><div class="li-i">${b.br ? brLink(b.br, brImg(b.br, 34)) : ""}<div><b>${b.br ? brLink(b.br, esc(pretty(b.br.name))) : "—"} · ${b.ev?.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(modeName(modeOf(b)))}</a>` : esc(modeName(modeOf(b)))}</b><small>${when(parseBT(b.t))}${b.ev?.map ? " · " + (b.ev.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(mapNm(b.ev.map))}</a>` : esc(mapNm(b.ev.map))) : ""}${b.rank != null ? " · " + t("place") + " " + b.rank : ""}${b.lo && b.lo[0] != null && b.type === "ranked" ? " · " + t("lobbyVs", { t: fmt(Math.round(b.lo[0])), p: b.lo[1] ?? "—" }) : b.lo && b.type === "soloRanked" && b.lo[0] <= 22 ? " · " + esc(rankName(b.lo[0])) : ""}</small></div></div><span class="pill ${isWin(b) ? "si" : "no"}">${b.tc != null ? sign(b.tc) : isWin(b) ? t("win") : t("loss")}</span></li>`).join("")}</ul>
      <div class="morebar">${battles.length > lastN ? `<button id="lastMore">${t("seeMore", { n: Math.min(10, battles.length - lastN) })}</button>` : ""}${lastN > 8 ? `<button id="lastLess">${t("seeLess")}</button>` : ""}</div>` : `<p class="muted">${t("noGames")}</p>`}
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
    <div class="box"><h3>🔥 ${t("streaksNow")}</h3>${streakNow.length ? streakNow.map(b => row(brN(b, `<span class="cell-i">${brImg(b, 28)}${esc(b.nice)}</span>`), b.streak)).join("") : `<p class="muted">—</p>`}
      <h3 style="margin-top:16px">${t("streaksMax")}</h3>${streakMax.length ? streakMax.map(b => row(brN(b, `<span class="cell-i">${brImg(b, 28)}${esc(b.nice)}</span>`), b.maxStreak)).join("") : `<p class="muted">—</p>`}</div>
    <div class="box"><h3>${t("powerDist")}</h3>
      <div class="vb">${pw.map((v, i) => `<div><b style="bottom:calc(${v / pwMax * 80}% + 22px)">${v || ""}</b><i style="height:${v / pwMax * 80}%;background:${i === 10 ? "var(--g)" : "var(--y)"}"></i><span>${i + 1}</span></div>`).join("")}</div>
      ${coll.length ? `<h3 style="margin-top:16px">${t("tabs.coleccion")}</h3>` + coll.map(([k, h, tt]) => hbar(t(k), tt ? Math.round(h / tt * 100) : 0, `${h}/${tt}`, tt ? Math.round(h / tt * 100) + " %" : "")).join("") : ""}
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
  <div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">★ ${t("following")}</h3><a class="small" href="#pros">${t("tabs.pros")} →</a></div>
    ${favs().length ? `<div class="chips" style="margin-top:10px">${favs().map(tag => `<span class="favchip">${nameBtn(tag, favName(tag))}${favBtn(tag, favName(tag))}</span>`).join("")}</div>` : `<p class="muted">${t("favEmpty")}</p>`}</div>`;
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
      <div class="r1"><h3 class="bn">${brLink(b, brImg(b, 44) + `<span>${esc(b.nice)}</span>`)}</h3><span class="tags">${(b.streak || 0) >= 3 ? `<span class="tag hot" title="${t("streakNow")}">🔥 ${b.streak}</span>` : ""}${p ? `<span class="tag p">P${p}</span>` : b.trophies >= 750 ? `<span class="tag">${t("skin")}</span>` : ""}</span></div>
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

// ───────── tus rivales: nivel del lobby, counters y compañeros ─────────
const RANK_NAMES = (() => { const out = []; for (const tr of ["BRONZE", "SILVER", "GOLD", "DIAMOND", "MYTHIC", "LEGENDARY", "MASTERS"]) for (const r of ["I", "II", "III"]) out.push(tr + " " + r); out.push("PRO"); return out; })();
const rankName = n => n >= 1 && n <= 22 ? league(RANK_NAMES[Math.round(n) - 1]) : "—";
function rivalsBox(sel) {
  const withLo = sel.filter(b => b.lo);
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
      ${tro.length ? `<div><h4>🏆 ${t("rivTrophy")}</h4><p class="cmpv"><span>${t("you")}: <b>${fmt(avgMeT)}</b></span><span>${t("rivals")}: <b>${fmt(avgOppT)}</b></span></p>${bars(gT, L3)}<p class="muted small">${t("rivTrophyNote")}</p></div>` : ""}
      ${pwr.length ? `<div><h4>⚡ ${t("rivPower")}</h4><p class="cmpv"><span>${t("you")}: <b>${avgMeP}</b></span><span>${t("rivals")}: <b>${avgOppP}</b></span></p>${bars(gP, P3)}<p class="muted small">${t("rivPowerNote")}</p></div>` : ""}
      ${rk.length ? `<div><h4>🎖 ${t("rivRanked")}</h4><p class="cmpv"><span>${t("you")}: <b>${esc(rankName(avgMeR))}</b></span><span>${t("rivals")}: <b>${esc(rankName(avgOppR))}</b></span></p>${bars(gR, R3)}<p class="muted small">${t("rivRankedNote")}</p></div>` : ""}
    </div>
    ${hard.length || mates.length ? `<div class="rivg" style="margin-top:14px">
      ${hard.length ? `<div><h4>😖 ${t("rivHard")}</h4>${hard.map(brRow).join("")}</div>` : ""}
      ${easy.length ? `<div><h4>😎 ${t("rivEasy")}</h4>${easy.map(brRow).join("")}</div>` : ""}
      ${mates.length ? `<div><h4>🤝 ${t("rivMates")}</h4>${mates.map(brRow).join("")}</div>` : ""}
    </div><p class="muted small">${t("rivCountersNote", { n: minN })}</p>` : ""}
  </div>`;
}

function vAnalisis() {
  const all = battles, sel = inPeriod(all);
  const spanDays = all.length ? Math.max(1, Math.round((Date.now() - parseBT(all[all.length - 1].t)) / 864e5)) : 0;
  const head = `<div class="row"><h2 style="margin:0">${t("analysis")}</h2><div class="seg" role="group" aria-label="${t("period")}">${[7, 14, 30].map(n => `<button class="chip" data-per="${n}" aria-pressed="${String(settings.period || 7) === String(n)}">${t("dN", { n })}</button>`).join("")}<button class="chip" data-per="all" aria-pressed="${settings.period === "all"}">${esc(t("dAll", { n: spanDays }))}</button></div></div>`;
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
  const dl = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = localKey(d); return { d, v: (dayMap.get(k) || []).reduce((x, b) => x + (b.tc || 0), 0) }; });
  const mx = Math.max(1, ...dl.map(x => Math.abs(x.v)));
  // consejos
  const tips = [];
  const m5 = modes.filter(x => x.a.length >= 5).sort((a, b) => b.wr - a.wr);
  if (m5.length) tips.push(t("tipBestMode", { m: esc(modeName(m5[0].m)), p: m5[0].wr }));
  if (m5.length > 1 && m5[m5.length - 1].wr < 45) tips.push(t("tipWorstMode", { m: esc(modeName(m5[m5.length - 1].m)), p: m5[m5.length - 1].wr }));
  const bad = brs.filter(x => x.a.length >= 4 && x.tc < 0).sort((a, b) => a.tc - b.tc)[0];
  if (bad) tips.push(t("tipBadBrawler", { b: brN(bad.n, esc(pretty(bad.n))), v: fmt1(Math.abs(bad.tc)) }));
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
  return head + `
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
    <div class="box"><h3>${t("perDay")}</h3>
      <div class="vbz">${["pos", "neg"].map(side => `<div class="vb" style="height:100%;padding:0;${side === "neg" ? "align-items:flex-start" : ""}">${dl.map(x => `<div style="justify-content:${side === "neg" ? "flex-start" : "flex-end"}">${side === "pos" && x.v > 0 ? `<i style="height:${x.v / mx * 100}%" title="${sign(x.v)}"></i>` : side === "neg" && x.v < 0 ? `<i class="neg" style="height:${-x.v / mx * 100}%" title="${sign(x.v)}"></i>` : ""}</div>`).join("")}</div>`).join("")}</div>
      <div class="vb" style="height:auto;padding:0">${dl.map((x, i) => `<div><span>${i % 2 ? "" : x.d.getDate()}</span></div>`).join("")}</div>
    </div>
  </div>
  ${rivalsBox(sel)}
  <div class="box" style="margin-top:20px"><h3>${t("compareTitle")}</h3>${cmp}</div>`;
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
      ${missing.length ? `<p class="small" style="margin-top:12px"><b>${t("missingBr", { n: missing.length })}</b> ${missing.join(", ")}</p>` : cat.length ? `<p class="okmsg" style="margin-top:12px">${t("allBrawlers")}</p>` : ""}
    </div>
    <div class="box"><h3>${t("myCollect")}</h3>
      <p class="muted small" style="margin-top:-4px">${t("collectNote")}</p>
      <ul class="collc">${coll.map((c, i) => { const p = c.total > 0 ? Math.min(100, Math.round(c.have / c.total * 100)) : 0; const nm = esc(c.text || t("col." + c.id)); return `<li><span class="cn">${nm}</span>
        <span class="cin"><input type="number" min="0" inputmode="numeric" value="${c.have}" data-ch="${i}" aria-label="${nm}: ${t("have")}"><span>/</span><input type="number" min="0" inputmode="numeric" value="${c.total || ""}" placeholder="${t("total")}" data-ct="${i}" aria-label="${nm}: ${t("total")}"></span>
        <span class="cp"><span class="bar"><i style="width:${p}%"></i></span><small class="muted">${c.total > 0 ? p + "%" : ""}</small></span><button data-cdel="${i}" aria-label="${t("remove")} ${nm}">✕</button></li>`; }).join("")}</ul>
      <form class="addrow" id="addcoll"><input id="colltxt" placeholder="${esc(t("addCollect"))}" aria-label="${esc(t("addCollect"))}"><button class="pri">${t("add")}</button></form>
    </div>
  </div>
  ${hasItems ? `<div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("pending")}</h3><button class="chip" id="collAll" aria-pressed="${!!settings.collAll}">${t("showAll")}</button></div>
    <p class="muted small">${t("sortHint")}</p><table class="tbl stack"><thead><tr>${th("name", t("brawler"), false)}${th("tr", t("trophies"))}${th("power", t("power"))}${th("g", t("gadgetsS"))}${th("s", t("starS"))}${hcKnown ? th("h", t("hyperS")) : ""}${th("gr", t("gearsS"))}${mine.some(b => b.buffies) ? th("buf", t("buffiesS")) : ""}${th("miss", t("missingS"))}</tr></thead><tbody>
    ${inc.slice(0, 120).map(x => `<tr><td>${brLink(x.b, `<span class="cell-i">${brImg(x.b, 26)}<b>${esc(x.b.nice)}</b></span>`)}</td><td class="n">${fmt(x.b.trophies)}</td><td class="n">${tick(x.b.power, 11)}</td><td class="n">${tick(x.g, x.gT)}</td><td class="n">${tick(x.s, x.sT)}</td>${hcKnown ? `<td class="n">${tick(x.h, x.hT)}</td>` : ""}<td class="n">${x.gr}</td>${x.b.buffies ? `<td class="n">${["g", "s", "h"].map(k => x.b.buffies[k] ? `<span class="up">${k.toUpperCase()}</span>` : `<span class="muted">·</span>`).join(" ")}</td>` : ""}<td class="n"><b>${x.miss}</b></td></tr>`).join("") || `<tr><td colspan="9">${t("allDone")}</td></tr>`}
    </tbody></table></div>` : ""}`;
}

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
  const cur8 = window.CONTENT?.tierlist, curated = cur8 && Object.values(cur8.tiers || {}).some(a => a.length);
  const curAge = cur8?.updated ? (Date.now() - new Date(cur8.updated)) / 864e5 : 99;
  const now = Date.now();
  const active = rotation.filter(r => parseBT(r.start).getTime() <= now && parseBT(r.end).getTime() > now);
  const evRows = active.map(r => {
    const mp = sum.byMap?.[r.ev.map], mpN = mp ? mp.top.reduce((a, x) => a + x.n, 0) : 0;
    const useMap = mp && mpN >= 6, list = (useMap ? mp.top : sum.byMode?.[r.ev.mode] || []).filter(x => x.n >= 3).slice(0, 4);
    return { r, useMap, list };
  }).sort((a, b) => b.list.length - a.list.length).map(({ r, useMap, list }) => `<tr>
    <td><a class="evmini" href="#map-${esc(r.ev.id)}"><span class="evthumb sm">${mapImg(r.ev.id)}</span><span><b class="bn">${modeIcon(r.ev.mode, 18)}<span>${esc(mapNm(r.ev.map || ""))}</span></b><small class="muted">${esc(modeName(r.ev.mode))} · ${useMap ? t("onMap") : t("onMode")}</small></span></a></td>
    <td><div class="picks">${list.length ? list.map(x => brLink(x, `<span class="pk" title="${esc(pretty(x.name))} · ${Math.round(x.w / x.n * 100)} % · ${x.n}">${brImg(x, 34)}<small>${Math.round(x.w / x.n * 100)}%</small></span>`)).join("") : `<span class="muted small">${t("noPicks")}</span>`}</div></td></tr>`).join("");
  const pt = window.CONTENT?.patch, tr = trends(sum);
  const chg = c => `<li class="chg ${c.k}">${brLink({ name: c.br }, brImg({ name: c.br }, 34))}<div><b>${brLink({ name: c.br }, esc(pretty(c.br)))} <span class="tag ${c.k}">${t("k_" + c.k)}</span></b><small>${esc(c[L()] || c.es)}</small></div></li>`;
  const trow = x => `<li>${brLink({ name: x.name }, `<span class="cell-i">${brImg({ name: x.name }, 26)}${esc(pretty(x.name))}</span>`)}<span class="${x.d > 0 ? "up" : "down"}">${x.d > 0 ? "▲" : "▼"} ${Math.abs(x.d).toFixed(1)} pp</span></li>`;
  const comTop = (stats?.brawlers || []).filter(x => x.n >= Math.max(30, Math.round((stats.games || 0) * 0.01))).map(x => ({ ...x, wr: Math.round(x.w / x.n * 100) })).sort((a, b) => b.wr - a.wr).slice(0, 8);
  return `<h2>${t("tabs.meta")}</h2>
  <p class="sub">${t("metaIntro", { g: fmt(sum.games || games), p: sum.pros?.length || 0, d: sum.days || 7 })}</p>
  <div class="row" style="justify-content:flex-start;gap:12px;margin-bottom:14px">${ptypeSeg()}</div>${ptypeNote()}
  <div class="box" style="margin-bottom:20px"><h3>${t("forEvents")}</h3>
    ${evRows ? `<div class="scroll"><table class="tbl evt"><tbody>${evRows}</tbody></table></div>` : `<p class="muted">${t("noRotation")}</p>`}</div>
  <div class="cols" style="margin-bottom:20px">
    <div class="box"><h3>${t("patchTitle")}</h3>${pt ? `<p class="muted small">${esc(pt.name[L()])} · ${esc(pt.note[L()])}${pt.date ? " " + t("patchAge", { n: Math.round((Date.now() - new Date(pt.date)) / 864e5) }) : ""}</p>
      <ul class="chgl">${pt.changes.map(chg).join("")}</ul>
      <details class="mt"><summary>${esc(pt.older[L()])}</summary><ul class="chgl">${pt.olderChanges.map(chg).join("")}</ul></details>` : `<p class="muted">—</p>`}</div>
    <div class="box"><h3>${t("trendTitle")}</h3>
      ${tr === undefined ? loadingBox() : !tr ? `<p class="muted">${t("trendSoon")}</p>` : tr.few ? `<p class="muted">${t("trendFew", { n: tr.few })}</p>` : `<div class="trg"><div><h4 class="up">${t("goingUp")}</h4><ul class="trl">${tr.up.map(trow).join("") || `<li class="muted">—</li>`}</ul></div><div><h4 class="down">${t("goingDown")}</h4><ul class="trl">${tr.down.map(trow).join("") || `<li class="muted">—</li>`}</ul></div></div>`}
      <p class="muted small">${t("trendNote")}</p>
      ${comTop.length ? `<h4 style="margin-top:16px">${t("comTop", { n: fmt(stats.games) })}</h4>${comTop.map(x => hbar(pretty(x.name), x.wr, x.wr + " %", x.n, brLink({ name: x.name }, brImg({ name: x.name }, 22)))).join("")}<p class="muted small">${t("comTopNote")}</p>` : ""}
    </div>
  </div>
  <div class="box" style="margin-bottom:20px"><div class="row"><h3 style="margin:0">${t("tierAuto")}</h3><div class="seg"><button class="chip" data-tsrc="com" aria-pressed="${!!useCom}">${t("srcCom2")}</button><button class="chip" data-tsrc="pros" aria-pressed="${!useCom}">${t("srcPros")}</button></div></div>
    ${["S", "A", "B", "C"].map(k => tiers[k].length ? `<div class="tier"><span class="tl t${k}">${k}</span><div class="chips">${tiers[k].map(chip).join("")}</div></div>` : "").join("")}
    <p class="muted small">${useCom ? t("tierComNote", { g: fmt(stats.games), p: fmt(stats.players || 0), n: minN }) : t("tierAutoNote", { n: minN })}</p></div>
  ${curated ? `<details class="box" style="margin-bottom:20px" ${curAge < 21 ? "open" : ""}><summary><h3 style="display:inline">${t("tierCurated")}</h3> <span class="tag">${t("updatedOn", { d: fmtDate(cur8.updated) })}</span>${curAge >= 21 ? ` <span class="tag hot">${t("mayBeOld")}</span>` : ""}</summary>${cur8.note?.[L()] ? `<p class="muted small">${esc(cur8.note[L()])}</p>` : ""}
    ${["S", "A", "B", "C"].map(k => (cur8.tiers[k] || []).length ? `<div class="tier"><span class="tl t${k}">${k}</span><div class="chips">${cur8.tiers[k].map(n => brLink({ name: n }, `<span class="bchip">${brImg({ name: n }, 34)}<span><b>${esc(pretty(n))}</b></span></span>`)).join("")}</div></div>` : "").join("")}</details>` : ""}
  <div class="box"><h3>${t("mostPicked")}</h3>${all.slice(0, 12).map(x => hbar(pretty(x.name), Math.round(x.n / all[0].n * 100), Math.round(x.n / games * 1000) / 10 + " %", x.n, brLink(x, brImg(x, 22)))).join("")}<p class="muted small">${t("mostPickedNote")}</p></div>`;
}

// ───────── vista: guías ─────────
function vGuias() {
  const g = window.CONTENT?.guides?.[L()] || window.CONTENT?.guides?.es || [];
  const open = new Set(Array.isArray(settings.guidesOpen) ? settings.guidesOpen : [settings.guide || g[0]?.id]);
  return `<h2>${t("tabs.guias")}</h2><p class="sub">${t("guidesIntro")}</p>
  <div class="guides">${g.map(x => { const o = open.has(x.id); return `<section class="box guide${o ? " open" : ""}" id="guide-${esc(x.id)}"><button class="gsum" data-gtoggle="${esc(x.id)}" aria-expanded="${o}" aria-controls="gb-${esc(x.id)}">${x.icon || ""}<span>${esc(x.title)}</span><span class="gpm" aria-hidden="true">${o ? "−" : "+"}</span></button>${o ? `<div class="gbody" id="gb-${esc(x.id)}">${x.body}</div>` : ""}</section>`; }).join("")}</div>`;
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

// ───────── fichas, modos y mapas ─────────
const ES = () => L() === "es" ? D.es : null;
async function loadEs() { if (L() !== "es" || D.es !== undefined) return; try { D.es = await getJSON("brawlers-es.json"); } catch { D.es = null; } }
const trT = (id, en) => ES()?.t?.[String(id)] || en || "";
const trCls = c => ES()?.cls?.[c] || c;
const trRar = r => ES()?.rarity?.[r] || r;
const GEAR_ES = { "DAMAGE": "Daño", "SPEED": "Velocidad", "SHIELD": "Escudo", "HEALTH": "Vida", "VISION": "Visión", "RELOAD SPEED": "Velocidad de recarga", "SUPER CHARGE": "Carga de súper", "GADGET CHARGE": "Carga de gadget", "PET POWER": "Poder de mascota", "GADGET COOLDOWN": "Enfriamiento de gadget", "TALK TO THE HAND": "Habla con la mano", "STICKY SPIKES": "Púas pegajosas", "ENDURING TOXIN": "Toxina duradera", "SUPER TURRET": "Súper torreta", "LINGERING SMOKE": "Humo persistente", "STICKY OIL": "Aceite pegajoso", "BADGE OF HONOR": "Insignia de honor", "QUADRUPLETS": "Cuatrillizos", "EXHAUSTING STORM": "Tormenta agotadora", "THICC HEAD": "Cabezón", "BAT STORM": "Tormenta de murciélagos" };
const gearName = g => L() === "es" ? (GEAR_ES[String(g).toUpperCase()] || pretty(g)) : pretty(g);
const infoOf = id => (D.info || []).find(x => String(x.id) === String(id));
const modeMeta = m => D.modes?.[String(m || "").toLowerCase()] || null;
const MODE_ALIAS = { tagteam: 48000024, airhockey: 48000045, deathmatch5v5: 48000031 };
const modeIcon = (m, size = 24) => { const x = modeMeta(m), id = x?.id || MODE_ALIAS[String(m || "").toLowerCase()]; return id ? img(`game-modes/regular/${id}.png`, size, "mi") : ""; };
const mapImg = (id, cls = "mapimg") => id && imgs() ? `<img class="${cls}" src="${CDN}/maps/regular/${id}.png" loading="lazy" decoding="async" alt="" onerror="this.remove()">` : "";
const brLink = (b, inner) => { const id = b?.id ?? brId(b); return id != null ? `<a class="blink" href="#brawler-${esc(id)}">${inner}</a>` : inner; };

// ───────── gráficas de línea genéricas ─────────
const CHARTS = {};
function lineChart(key, labels, values, color = "#ffc21a") {
  CHARTS[key] = { labels, values, color };
  return `<div class="fig" data-chart="${key}"><svg></svg></div>`;
}
function drawCharts() {
  for (const f of document.querySelectorAll(".fig[data-chart]")) {
    const c = CHARTS[f.dataset.chart], s = f.querySelector("svg"); if (!c || !s) continue;
    const W = s.clientWidth, H = s.clientHeight, pad = { l: 56, r: 14, t: 14, b: 28 }, v = c.values;
    if (!W || !H) continue;
    if (v.length < 2) { s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".6">${esc(t("comeBack"))}</text>`; continue; }
    const min = Math.min(...v), max = Math.max(...v), span = Math.max(1, max - min);
    const x = i => pad.l + i * (W - pad.l - pad.r) / (v.length - 1), y = n => pad.t + (1 - (n - min) / span) * (H - pad.t - pad.b);
    const path = v.map((n, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(n).toFixed(1)).join(" ");
    const ticks = [min, min + span / 2, max].map(n => `<text x="${pad.l - 8}" y="${y(n) + 4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${fmt(Math.round(n))}</text><line x1="${pad.l}" x2="${W - pad.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".1"/>`).join("");
    const lbl = W > 420 ? [0, v.length - 1].map(i => `<text x="${x(i)}" y="${H - 8}" text-anchor="${i ? "end" : "start"}" font-size="12" fill="currentColor" opacity=".6">${esc(c.labels[i])}</text>`).join("") : "";
    s.innerHTML = `${ticks}${lbl}<path d="${path} L${x(v.length - 1)} ${H - pad.b} L${x(0)} ${H - pad.b}Z" fill="${c.color}" opacity=".22"/><path d="${path}" fill="none" stroke="${c.color}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="5" fill="#ff3d7f"/>`;
  }
}
const dayLbl = d => new Date(d + "T12:00").toLocaleDateString(loc(), { day: "numeric", month: "short" });

// ───────── tier list compartida (datos de los pros) ─────────
function autoTiers(sum) {
  const all = sum?.picks || [], games = all.reduce((a, x) => a + x.n, 0) || 1, mu = all.reduce((a, x) => a + x.w, 0) / games;
  const minN = Math.max(4, Math.round(games * 0.006));
  const scored = all.filter(x => x.n >= minN).map(x => ({ ...x, s: (x.w + 10 * mu) / (x.n + 10) })).sort((a, b) => b.s - a.s);
  const cut = [0.08, 0.28, 0.6].map(f => Math.max(1, Math.round(scored.length * f)));
  const out = {}; scored.forEach((x, i) => out[x.name] = i < cut[0] ? "S" : i < cut[1] ? "A" : i < cut[2] ? "B" : "C");
  return out;
}
const curatedTier = name => { const tl = window.CONTENT?.tierlist?.tiers || {}; for (const k of ["S", "A", "B", "C"]) if ((tl[k] || []).some(n => n.toUpperCase() === String(name).toUpperCase())) return k; return null; };

// ───────── ¿qué juego ahora? ─────────
function suggestions(limit = 3) {
  const sum = D.proSum, now = Date.now();
  const act = rotation.filter(r => parseBT(r.start).getTime() <= now && parseBT(r.end).getTime() > now);
  if (!act.length || !P) return [];
  const cand = [];
  for (const e of act) {
    const proList = (sum?.byMap?.[e.ev.map]?.top || []).concat(sum?.byMode?.[e.ev.mode] || []);
    for (const b of brawlers()) {
      const mine = battles.filter(x => x.br?.id === b.id), mineM = mine.filter(x => modeOf(x) === e.ev.mode);
      const wM = mineM.filter(isWin).length, wA = mine.filter(isWin).length;
      const my = mineM.length >= 2 ? (wM + 2.5) / (mineM.length + 5) : ((wA + 2.5) / (mine.length + 5)) * 0.7 + 0.15;
      const px = proList.find(x => String(x.name).toUpperCase() === String(b.name).toUpperCase());
      const pro = px ? ((px.w + 2) / (px.n + 4)) * Math.min(1, px.n / 6) + 0.1 : 0.35;
      const rem = target(b) - b.trophies, inQ = my_queue_has(b.id);
      const goalS = rem <= 30 ? 1 : rem <= 80 ? 0.75 : rem <= 150 ? 0.45 : 0.15;
      const pow = b.power >= 11 ? 1 : b.power >= 9 ? 0.8 : b.power >= 7 ? 0.5 : 0.2;
      const score = 0.46 * my + 0.16 * pro + 0.22 * (goalS + (inQ ? 0.3 : 0)) + 0.12 * pow + ((b.streak || 0) >= 3 ? 0.04 : 0);
      const why = [];
      if (mineM.length >= 3) why.push(t("whyMode", { p: Math.round(wM / mineM.length * 100), m: modeName(e.ev.mode) }));
      if (px && px.n >= 3) why.push(t("whyPro", { p: Math.round(px.w / px.n * 100) }));
      if (rem <= 150) why.push(t("whyGoal", { n: rem, m: goalOf(b) ? fmt(target(b)) : msName(target(b)) }));
      if (inQ) why.push(t("whyQueue"));
      if ((b.streak || 0) >= 3) why.push(t("whyStreak", { n: b.streak }));
      if (!why.length && b.power >= 9) why.push(t("whyPower", { n: b.power }));
      cand.push({ e, b, score, why });
    }
  }
  cand.sort((a, b) => b.score - a.score);
  const out = [], usedB = new Set(), usedE = new Map();
  for (const c of cand) {
    const mk = c.e.ev.mode;
    if (usedB.has(c.b.id) || (usedE.get(mk) || 0) >= 1) continue;
    out.push(c); usedB.add(c.b.id); usedE.set(mk, (usedE.get(mk) || 0) + 1);
    if (out.length >= limit) break;
  }
  return out;
}
const my_queue_has = id => (my?.queue || []).includes(String(id));
function playCard() {
  if (!("proSum" in D)) need("proSum", "data/pros/summary.json", null);
  const s = suggestions(3);
  if (!s.length) return "";
  return `<div class="box play"><div class="row"><h3 style="margin:0">${t("whatNow")}</h3><span class="muted small">${t("whatNowSub")}</span></div>
    <div class="playg">${s.map((c, i) => `<div class="pcard2">
      <a class="pmap" href="#map-${esc(c.e.ev.id)}" title="${esc(t("openMap"))}">${mapImg(c.e.ev.id)}<span class="pmode">${modeIcon(c.e.ev.mode, 22)}${esc(modeName(c.e.ev.mode))}</span></a>
      <div class="pbody"><a href="#brawler-${c.b.id}" title="${esc(t("openBrawler"))}">${brImg(c.b, 52)}</a><div><a class="pn" href="#brawler-${c.b.id}"><b>${i + 1}. ${esc(c.b.nice)}</b></a><a class="small blink" href="#map-${esc(c.e.ev.id)}">${esc(mapNm(c.e.ev.map || ""))}</a></div></div>
      <ul class="why">${c.why.slice(0, 3).map(w => `<li>${esc(w)}</li>`).join("")}</ul></div>`).join("")}</div></div>`;
}

const inkOn = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "")); if (!m) return "#141b3a"; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#141b3a" : "#ffffff"; };
// ───────── vista: ficha de brawler ─────────
let selBr = null;
const STAT_ES = { "Health": "Vida", "Damage": "Daño", "Damage per shell": "Daño por perdigón", "Damage per bullet": "Daño por bala", "Damage per explosion": "Daño por explosión", "Damage per rocket": "Daño por cohete", "Damage per second": "Daño por segundo", "Damage per projectile": "Daño por proyectil", "Damage per hit": "Daño por golpe", "Damage per tick": "Daño por tic", "Damage on hit": "Daño al impactar", "Heal": "Curación", "Healing": "Curación", "Heal per second": "Curación por segundo", "Shield": "Escudo", "Pet Health": "Vida de la mascota", "Turret Health": "Vida de la torreta", "Base Health": "Vida de la base", "Lawrie Health": "Vida de Lawrie", "Fire damage": "Daño de fuego", "Area damage": "Daño en área", "Explosion damage": "Daño de la explosión", "Contact damage": "Daño por contacto", "Damage per wave": "Daño por onda", "Damage per pellet": "Daño por perdigón", "Damage per spike": "Daño por púa", "Damage per tile": "Daño por casilla", "Damage per bounce": "Daño por rebote", "Damage per slash": "Daño por tajo", "Damage per punch": "Daño por puñetazo", "Damage per orb": "Daño por orbe", "Damage per arrow": "Daño por flecha", "Damage per bomb": "Daño por bomba", "Damage per missile": "Daño por misil", "Damage per laser": "Daño por láser", "Damage per kunai": "Daño por kunai", "Damage per card": "Daño por carta", "Damage per bubble": "Daño por burbuja", "Damage per ball": "Daño por bola", "Damage per blade": "Daño por hoja", "Damage per swing": "Daño por golpe", "Damage per frog": "Daño por rana", "Damage (max)": "Daño (máx.)", "Damage (min)": "Daño (mín.)" };
const statLbl = l => { if (!l) return ""; if (L() !== "es") return l; return STAT_ES[l] || ES()?.tx?.[l] || l.replace(/^Damage per /, "Daño por ").replace(/^Damage/, "Daño").replace(/Health$/, "vida").replace(/^Heal/, "Curación"); };
const statVal = v => { if (!v) return ""; let x = String(v); if (L() === "es") x = x.replace(/seconds?/g, "s").replace(/\(Very Long\)/g, "(muy largo)").replace(/\(Long\)/g, "(largo)").replace(/\(Normal\)/g, "(normal)").replace(/\(Short\)/g, "(corto)").replace(/\(Very Short\)/g, "(muy corto)").replace(/\(Very Fast\)/g, "(muy rápido)").replace(/\(Fast\)/g, "(rápido)").replace(/\(Slow\)/g, "(lento)").replace(/\(Very Slow\)/g, "(muy lento)").replace(/\(with ([^)]+)\)/g, (m, a) => "(con " + trA(a) + ")").replace(/ · /g, " · "); return esc(x); };
const lv11 = v => { const n = parseFloat(String(v || "").replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? fmt(Math.round(n * 2)) : null; };
function wikiBox(w, name, power) {
  if (!w) return "";
  const S = w.stats || {};
  const num = v => { const m = String(v || "").replace(/,/g, "").match(/[0-9]+(\.[0-9]+)?/); return m ? parseFloat(m[0]) : null; };
  const lv = power && power >= 1 && power <= 11 ? power : 11;
  const at = (base, l) => Math.round(base * (1 + 0.1 * (l - 1)));
  const parts = v => String(v || "").split(" · ").map(x => x.trim()).filter(Boolean);
  const bullets = v => { const n = num(parts(v)[0]); return n && n > 1 ? n : null; };
  const big = (ico, cls, title, sub, base, nB) => base == null ? "" : `<div class="sbig ${cls}">
      <div class="sbig-h"><span class="sico">${ico}</span><div><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div></div>
      <div class="sbig-v"><b data-base="${base}">${fmt(at(base, lv))}</b>${nB ? `<span class="sx">× ${nB}</span>` : ""}</div>
      <div class="sbar"><i data-basew="${base}" style="width:${Math.round(at(base, lv) / at(base, 11) * 100)}%"></i></div>
      <small class="muted">${t("lvl1")}: ${fmt(base)} · ${t("lvl11")}: ${fmt(at(base, 11))}</small></div>`;
  const hp = num(S.Health), atk = num(S.Attack), sup = num(S.Super);
  const supIsHp = /health/i.test(S.SuperLabel || "");
  const mini = (ico, lbl, v) => { if (!v) return ""; const [main, ...rest] = parts(v); return `<div class="smini"><span class="sico s">${ico}</span><div><small>${esc(lbl)}</small><b>${statVal(main)}</b>${rest.map(r => `<span class="sr">${statVal(r)}</span>`).join("")}</div></div>`; };
  return `<div class="box statbox" style="margin-top:20px" data-statbox>
    <div class="row"><h3 style="margin:0">${t("statsTitle")}</h3>
      <div class="lvlpick" role="group" aria-label="${t("power")}"><span class="muted small">${t("power")}</span>${Array.from({ length: 11 }, (_, k) => `<button class="lv" data-lvl="${k + 1}" aria-pressed="${k + 1 === lv}">${k + 1}</button>`).join("")}</div></div>
    <div class="sbigs">
      ${big("❤", "hp", statLbl(S.HealthLabel || "Health"), "", hp)}
      ${big("⚔", "atk", `${t("mainAttack")}${w.attack ? " · " + esN(w, "attack") : ""}`, statLbl(S.AttackLabel || "Damage"), atk, bullets(S.AttackBullets))}
      ${big("★", supIsHp ? "hp2" : "sup", `${t("superL")}${w.super ? " · " + esN(w, "super") : ""}`, statLbl(S.SuperLabel || "Damage"), sup, bullets(S.SuperBullets))}
    </div>
    <div class="sminis">
      ${mini("🎯", t("rangeL"), S.AttackRange)}${mini("🎯", t("superRangeL"), S.SuperRange)}${mini("⏱", t("reloadL"), S.Reload)}${mini("👟", t("speedL"), S.MovementSpeed)}
      ${mini("⚡", t("superChargeL"), S.AttackSuperCharge)}${mini("🟣", t("hyperMultL"), S.HyperchargeMultiplier)}
      ${S.Gadget1Name ? mini("🛠", `${t("cooldownL")}: ${trA(S.Gadget1Name)}`, S.Gadget1Cooldown) : ""}${S.Gadget2Name ? mini("🛠", `${t("cooldownL")}: ${trA(S.Gadget2Name)}`, S.Gadget2Cooldown) : ""}
    </div>
    <p class="muted small" style="margin:12px 0 0">${t("statsNote2")} <a href="https://brawlstars.fandom.com/wiki/${encodeURIComponent(w.page || name)}" target="_blank" rel="noopener">Brawl Stars Wiki ↗</a> (CC BY-SA).</p></div>`;
}
function topWithBrawler(id, name) {
  const rk = got("rkB", "data/rankings/brawlers.json", { b: {} }), sum = D.proSum;
  const world = rk?.b?.[id] || [], pros = sum?.byBrawler?.[String(name).toUpperCase()] || [];
  if (rk === undefined) return "";
  return `<div class="cols" style="margin-top:20px">
    <div class="box"><h3>${t("topWorldBr")}</h3>${world.length ? `<table class="tbl"><tbody>${world.slice(0, 10).map(p => `<tr><td>${p.rank}</td><td><span class="cell-i">${pIcon(p.icon, 28)}<span><a class="blink" href="#pro-${esc(p.tag.replace("#", ""))}"><b>${esc(clean(p.name))}</b></a><br><small class="muted">${p.club ? clubOfLink({ tag: p.tag, club: p.club }, esc(clean(p.club))) : ""}</small></span></span></td><td class="n"><b>${fmt(p.trophies)}</b></td></tr>`).join("")}</tbody></table>` : `<p class="muted">${t("rkSoon")}</p>`}</div>
    <div class="box"><h3>${t("topProsBr")}</h3>${pros.length ? `<table class="tbl"><tbody>${pros.map(p => `<tr><td><a class="blink" href="#pro-${esc(p.tag.replace("#", ""))}"><b>${esc(clean(p.name))}</b></a></td><td class="n">${p.n} ${t("gamesN")}</td><td class="n"><b>${Math.round(p.w / p.n * 100)} %</b></td></tr>`).join("")}</tbody></table><p class="muted small">${t("topProsBrNote")}</p>` : `<p class="muted">${t("topProsNone")}</p>`}</div>
  </div>`;
}
function vBrawler() {
  if (!("info" in D)) need("info", "data/brawlers-info.json", []);
  if (!("stats" in D)) need("stats", "data/stats.json", null);
  const WK = got("wiki", "data/wiki.json", { b: {} });
  if (!("proSum" in D)) need("proSum", "data/pros/summary.json", null);
  const b = brawlers().find(x => String(x.id) === String(selBr));
  const inf = infoOf(selBr), cat = (D.cat || []).find(x => String(x.id) === String(selBr));
  const name = b?.nice || pretty(inf?.name || cat?.name || "");
  if (!b && !inf && !cat) return `<a class="back" href="#brawlers">← ${t("tabs.brawlers")}</a><div class="empty">${D.info === undefined ? t("loading") : t("noBrawler")}</div>`;
  const has = (list, n) => (list || []).some(x => String(x).toUpperCase() === String(n).toUpperCase());
  const sum = D.proSum, px = (sum?.picks || []).find(x => String(x.name).toUpperCase() === String(inf?.name || b?.name).toUpperCase());
  const tier = curatedTier(inf?.name || b?.name) || (sum ? autoTiers(sum)[String(inf?.name || b?.name).toUpperCase()] : null);
  const maps = sum ? Object.entries(sum.byMap || {}).map(([m, v]) => ({ m, mode: v.mode, x: v.top.find(y => String(y.name).toUpperCase() === String(inf?.name || b?.name).toUpperCase()) })).filter(z => z.x && z.x.n >= 2).sort((a, c) => c.x.n - a.x.n).slice(0, 5) : [];
  const mine = b ? battles.filter(x => x.br?.id === b.id) : [];
  const byM = [...group(mine, modeOf)].map(([m, a]) => ({ m, a, wr: winPct(a) })).sort((x, y) => y.a.length - x.a.length);
  const days = Object.keys(hist.days || {}).sort().filter(d => hist.days[d].b?.[b?.id] != null);
  const wkB = WK?.b?.[String(inf?.name || b?.name || cat?.name || "").toUpperCase()];
  const offi = n => L() === "es" ? wkB?.es?.abil?.[String(n).toLowerCase()] : null;
  const abil = (title, list, owned, folder, bk) => list?.length ? `<h3 style="margin-top:16px">${title}</h3><ul class="abil">${list.map(a => { const o = has(owned, a.name), of = offi(a.name), bf = of?.buff || (wkB?.abil?.[a.name.toLowerCase()]?.buff ? trX(wkB.abil[a.name.toLowerCase()].buff) : null), bo = b?.buffies?.[bk]; return `<li class="${o ? "own" : ""}">${img(`${folder}/regular/${a.id}.png`, 44, "ab") || `<span class="abph"></span>`}<div><b>${esc(of?.name || trA(a.name))}${(of?.name || trA(a.name)) !== a.name ? ` <small class="muted">(${esc(a.name)})</small>` : ""} <span class="ck ${o ? "" : "no"}">${o ? "✓ " + t("owned") : t("notOwned")}</span></b>${of?.desc ? `<p>${esc(of.desc)}</p>` : a.desc ? `<p>${esc(trT(a.id, a.desc))}</p>` : ""}${bf ? `<p class="bufl"><span class="buft ${bk}">${t("withBuffie")}</span> ${esc(bf)}${b?.buffies ? ` <span class="ck ${bo ? "" : "no"}">${bo ? "✓" : t("notOwned")}</span>` : ""}</p>` : ""}</div></li>`; }).join("")}</ul>` : "";
  const ICO = { h: '<svg viewBox="0 0 24 24" class="abico"><rect x="1" y="1" width="22" height="22" rx="6" fill="#7a3cff"/><path d="M13.5 3.5 6.5 13h5l-1 7.5 7-9.5h-5z" fill="#ffc21a" stroke="#141b3a" stroke-width="1.2" stroke-linejoin="round"/></svg>', buf: k => `<svg viewBox="0 0 24 24" class="abico"><rect x="1" y="1" width="22" height="22" rx="6" fill="${k === "g" ? "#1fbf75" : k === "s" ? "#ffc21a" : "#7a3cff"}"/><path d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff" stroke="#141b3a" stroke-width="1.2" stroke-linejoin="round"/></svg>` };
  const rarity = inf?.rarity;
  const wk = WK?.b?.[String(inf?.name || b?.name || cat?.name || "").toUpperCase()];
  const ab = wk?.abil || {}, bufOf = n => ab[String(n || "").toLowerCase()]?.buff;
  return `<a class="back" href="#brawlers">← ${t("tabs.brawlers")}</a>
  <div class="bhead">${brImg(b || inf || cat, 120)}<div>
    <h2>${esc(name)}</h2>
    <div class="chips">${inf?.cls ? `<span class="tag">${esc(trCls(inf.cls))}</span>` : ""}${rarity ? `<span class="tag" style="background:${esc(rarity.color || "")};color:${inkOn(rarity.color)}">${esc(trRar(rarity.name))}</span>` : ""}${tier ? `<span class="tl t${tier} small-t">${tier}</span>` : ""}${b && prest(b.trophies) ? `<span class="tag p">P${prest(b.trophies)}</span>` : ""}${b ? `<span class="tag">${t("power")} ${b.power}</span>` : `<span class="tag">${t("notUnlocked")}</span>`}</div>
    ${inf?.desc ? `<p class="bdesc">${esc(trT(inf.id, inf.desc))}${L() === "es" && !ES()?.t?.[String(inf.id)] ? ` <small class="muted">${t("descEn")}</small>` : ""}</p>` : ""}
  </div></div>
  ${b ? `<div class="stats">
    <div class="st hl"><b>${fmt(b.trophies)}</b><span>${t("trophies")}</span></div>
    <div class="st"><b>${fmt(b.highestTrophies)}</b><span>${t("bestTrophies")}</span></div>
    <div class="st"><b>${fmt(target(b) - b.trophies)}</b><span>${esc(t("toMilestone", { m: goalOf(b) ? fmt(target(b)) : msName(target(b)) }))} · ${games(target(b) - b.trophies)} ${t("games")}</span></div>
    <div class="st"><b>🔥 ${b.streak ?? 0}</b><span>${t("streakNow")}${b.maxStreak ? ` · ${t("maxStreak")} ${b.maxStreak}` : ""}</span></div>
  </div>
  <div class="box" style="margin-bottom:20px"><div class="bar"><i style="width:${pct(b)}%"></i></div>
    <div class="r4" style="margin-top:12px"><label for="g-${b.id}">${t("myGoal")}</label><input id="g-${b.id}" type="number" min="0" step="25" placeholder="${t("auto")}" value="${my.goals[b.id] ?? ""}" data-g="${b.id}"><button class="${my_queue_has(b.id) ? "in" : ""}" data-q="${b.id}">${my_queue_has(b.id) ? t("inQueue") : t("goal")}</button></div>
    ${b.skin ? `<p class="muted small" style="margin:10px 0 0">🎨 ${esc(pretty(b.skin))}</p>` : ""}</div>` : ""}
  <div class="cols">
    <div class="box"><h3>${t("abilities")}</h3>
      ${wk?.attack || wk?.super ? `<ul class="abil">${wk.attack ? `<li class="own"><span class="abph atk">⚔</span><div><b>${t("mainAttack")}: ${esc(esN(wk, "attack"))}${esN(wk, "attack") !== wk.attack ? ` <small class="muted">(${esc(wk.attack)})</small>` : ""}</b></div></li>` : ""}${wk.super ? `<li class="own"><span class="abph sup">★</span><div><b>${t("superL")}: ${esc(esN(wk, "super"))}${esN(wk, "super") !== wk.super ? ` <small class="muted">(${esc(wk.super)})</small>` : ""}</b></div></li>` : ""}</ul>` : ""}
      ${abil(t("cGadgets"), inf?.g, b?.gadgets, "gadgets", "g")}${abil(t("cStar"), inf?.sp, b?.starPowers, "star-powers", "s")}
      ${wk?.hyper ? `<h3 style="margin-top:16px">${t("cHyper")}</h3><ul class="abil"><li class="${b?.hyperCharges?.length ? "own" : ""}">${ICO.h}<div><b>${esc(esN(wk, "hyper"))}${esN(wk, "hyper") !== wk.hyper ? ` <small class="muted">(${esc(wk.hyper)})</small>` : ""} ${b ? `<span class="ck ${b.hyperCharges?.length ? "" : "no"}">${b.hyperCharges?.length ? "✓ " + t("owned") : t("notOwned")}</span>` : ""}</b>${(L() === "es" && wk.es?.hyperDesc) || wk.hyperDesc ? `<p>${esc(L() === "es" && wk.es?.hyperDesc ? wk.es.hyperDesc : trX(wk.hyperDesc))}</p>` : ""}${(L() === "es" && wk.es?.hyperBuff) || wk.hyperBuff ? `<p class="bufl"><span class="buft h">${t("withBuffie")}</span> ${esc(L() === "es" && wk.es?.hyperBuff ? wk.es.hyperBuff : trX(wk.hyperBuff))}${b?.buffies ? ` <span class="ck ${b.buffies.h ? "" : "no"}">${b.buffies.h ? "✓" : t("notOwned")}</span>` : ""}</p>` : ""}</div></li></ul>` : ""}
      ${!wk?.hyper && b?.hyperCharges?.length ? `<h3 style="margin-top:16px">${t("cHyper")}</h3><ul class="abil">${b.hyperCharges.map(h => `<li class="own">${ICO.h}<div><b>${esc(pretty(h))} <span class="ck">✓ ${t("owned")}</span></b></div></li>`).join("")}</ul>` : ""}
      ${b?.gears?.length ? `<h3 style="margin-top:16px">${t("cGears")}</h3><div class="chips">${b.gears.map((g, i) => `<span class="bchip">${b.gearIds?.[i] ? img(`gears/regular/${b.gearIds[i]}.png`, 34, "ab") : ""}<span><b>${esc(gearName(g))}</b></span></span>`).join("")}</div>` : ""}
      ${b?.buffies && !Object.values(ab).some(x => x.buff) && !wk?.hyperBuff ? `<h3 style="margin-top:16px">${t("buffiesS")}</h3><ul class="abil">${[["g", "cBufG", "bufGd"], ["s", "cBufS", "bufSd"], ["h", "cBufH", "bufHd"]].map(([k, l, dsc]) => `<li class="${b.buffies[k] ? "own" : ""}">${ICO.buf(k)}<div><b>${t(l)} <span class="ck ${b.buffies[k] ? "" : "no"}">${b.buffies[k] ? "✓ " + t("owned") : t("notOwned")}</span></b><p>${t(dsc)}</p></div></li>`).join("")}</ul>` : ""}
      ${!inf ? `<p class="muted small">${t("infoSoon")}</p>` : `<p class="muted small" style="margin-top:12px">${t("xNote")}</p>`}
      ${inf?.link ? `<p class="small" style="margin-top:14px"><a href="${esc(inf.link)}" target="_blank" rel="noopener">${t("moreInfo")} ↗</a></p>` : ""}
    </div>
    <div class="box"><div class="row"><h3 style="margin:0">${t("proUse")}</h3>${ptypeSeg()}</div>
      ${px ? `<div class="league"><b class="big2">${Math.round(px.w / px.n * 100)} %</b><span>${t("proUseLine", { n: px.n })}</span></div>` : `<p class="muted">${t("proNone")}</p>`}
      ${(() => { const cb = (D.stats?.brawlers || []).find(x => String(x.name).toUpperCase() === String(inf?.name || b?.name || cat?.name).toUpperCase()); const tot = (D.stats?.brawlers || []).reduce((a, x) => a + x.n, 0) || 1; return cb && D.stats?.source === "crawl" ? `<div class="league" style="margin-top:8px"><b class="big2">${Math.round(cb.w / cb.n * 100)} %</b><span>${t("comUseLine", { n: fmt(cb.n), p: (cb.n / tot * 600).toFixed(1) })}</span></div>` : ""; })()}
      ${maps.length ? `<h3 style="margin-top:12px">${t("bestMaps")}</h3>` + maps.map(z => hbar(z.m, Math.round(z.x.w / z.x.n * 100), Math.round(z.x.w / z.x.n * 100) + " %", z.x.n, modeIcon(z.mode, 20))).join("") : ""}
      ${b ? `<h3 style="margin-top:16px">${t("yourGames")}</h3>${mine.length ? `<p class="muted small">${t("yourGamesLine", { n: mine.length, p: winPct(mine) })}</p>` + byM.map(z => hbar(modeName(z.m), z.wr, z.wr + " %", z.a.length, modeIcon(z.m, 20))).join("") : `<p class="muted">${t("noGamesBr")}</p>`}` : ""}
    </div>
  </div>
  ${wikiBox(wk, inf?.name || name, b?.power)}
  ${topWithBrawler(selBr, inf?.name || b?.name || cat?.name)}
  ${b ? `<div class="box" style="margin-top:20px"><h3>${t("brHistory")}</h3>${lineChart("br" + b.id, days.map(dayLbl), days.map(d => hist.days[d].b[b.id]))}</div>` : ""}`;
}

// ───────── mapas ─────────
const mapLink = (r, inner) => `<a class="blink" href="#map-${esc(r.ev.id)}">${inner}</a>`;
const timeLeft = r => { const m = Math.max(0, Math.round((parseBT(r.end).getTime() - Date.now()) / 60000)); return m >= 60 ? t("hLeft", { h: Math.floor(m / 60), m: m % 60 }) : t("mLeft", { m }); };
function mapPicks(r) {
  const sum = D.proSum, mp = sum?.byMap?.[r.ev.map], mpN = mp ? mp.top.reduce((a, x) => a + x.n, 0) : 0;
  const useMap = mp && mpN >= 6;
  return { useMap, list: (useMap ? mp.top : sum?.byMode?.[r.ev.mode] || []).filter(x => x.n >= 2) };
}
function vMapas() {
  if (!("proSum" in D)) need("proSum", "data/pros/summary.json", null);
  const now = Date.now(), act = rotation.filter(r => parseBT(r.start).getTime() <= now && parseBT(r.end).getTime() > now).sort((a, b) => parseBT(a.end) - parseBT(b.end));
  const played = new Set(todayBattles().map(b => String(b.ev?.id)));
  return `<h2>${t("tabs.mapas")}</h2><p class="sub">${t("mapsIntro", { n: act.length })}</p>
  ${act.length ? `<div class="mapg">${act.map(r => { const pk = mapPicks(r); return `<a class="mapc" href="#map-${esc(r.ev.id)}" style="--mc:${esc(modeMeta(r.ev.mode)?.color || "#ffc21a")}">
    <div class="mapc-img">${mapImg(r.ev.id)}</div>
    <div class="mapc-b"><div class="bn">${modeIcon(r.ev.mode, 30)}<div><b>${esc(mapNm(r.ev.map || ""))}</b><small class="muted">${esc(modeName(r.ev.mode))} · ${esc(timeLeft(r))}</small></div></div>
    <div class="mapc-top">${pk.list.slice(0, 4).map(x => `<span data-brgo="${esc(brId(x) ?? "")}" title="${esc(pretty(x.name))}">${brImg(x, 30)}</span>`).join("")}</div>
    <span class="pill ${played.has(String(r.ev.id)) ? "si" : "no"}">${played.has(String(r.ev.id)) ? t("playedToday") : t("notPlayed")}</span></div></a>`; }).join("")}</div>` : `<div class="empty">${t("noRotation")}</div>`}`;
}
let selMap = null;
function tagTeamInfo(st) {
  const f = (D.statsRaw || st)?.formats?.tagTeam, fm = f ? Object.entries(f).sort((a, b) => b[1] - a[1])[0] : null;
  const fmt2 = fm ? (fm[0] === "solo2" || fm[0] === "1v1" ? t("fmt1v1") : fm[0].startsWith("solo") ? t("fmtSolo", { n: fm[0].slice(4) }) : t("fmtTeams", { x: fm[0].split("v").length, y: fm[0].split("v")[0] })) : null;
  return `<div class="note"><b>${t("ttTitle")}</b><p class="small" style="margin:4px 0 0">${t("tagTeamNote")}${fmt2 ? " " + t("ttFormat", { f: fmt2, n: fm[1] }) : " " + t("ttNoData")}</p></div>`;
}
function vMap() {
  if (!("proSum" in D)) need("proSum", "data/pros/summary.json", null);
  const stats = got("stats", "data/stats.json", null), mapsInfo = got("maps", "data/maps.json", {}) || {};
  let r = rotation.find(x => String(x.ev.id) === String(selMap));
  const inRot = !!r;
  if (!r) {
    const all = got("mapsAll", "data/maps-all.json", { list: [] }), rh = got("rotHist", "data/rotation-history.json", {});
    if (all === undefined || rh === undefined) return `<a class="back" href="#mapasall">← ${t("allMapsT")}</a>` + loadingBox();
    const m = all.list.find(x => String(x.id) === String(selMap)), h = rh[selMap];
    if (!m && !h) return `<a class="back" href="#mapasall">← ${t("allMapsT")}</a><div class="empty">${t("mapGone")}</div>`;
    r = { ev: { id: +selMap, mode: h?.mode || MODE_EN2KEY[m?.mode] || m?.mode, map: h?.name || m?.name }, gm: m?.gm, env: m?.env, off: m?.off, last: h?.last || m?.last, color: m?.color };
  }
  const pk = mapPicks(r), mm = modeMeta(r.ev.mode), info = { env: r.env, ...(mapsInfo[r.ev.id] || {}) };
  const mine = battles.filter(b => String(b.ev?.id) === String(r.ev.id) || b.ev?.map === r.ev.map);
  const byB = [...group(mine, b => b.br?.name)].map(([n, a]) => ({ n, a, wr: winPct(a), id: a[0]?.br?.id, tc: a.reduce((x, b) => x + (b.tc || 0), 0) })).sort((x, y) => y.a.length - x.a.length);
  const sug = !inRot ? [] : suggestions(40).filter(c => String(c.e.ev.id) === String(r.ev.id)).slice(0, 3);
  const owned = new Set(brawlers().map(b => String(b.name).toUpperCase()));
  const com = stats?.maps?.[r.ev.map], comMode = stats?.modes?.[r.ev.mode];
  const src = settings.mapSrc || "pros", n = settings.mapN || 8;
  const list = src === "com" ? (com?.n >= 20 ? com.top : comMode?.top || []).filter(x => x.n >= 3) : pk.list;
  const sumTc = mine.reduce((x, b) => x + (b.tc || 0), 0);
  const zsrc = `${CDN}/maps/regular/${r.ev.id}.png`;
  return `<a class="back" href="#${inRot ? "mapas" : "mapasall"}">← ${inRot ? t("tabs.mapas") : t("allMapsT")}</a>
  <div class="maphead" style="--mc:${esc(mm?.color || "#ffc21a")}">
    <button class="maphead-img zoomable" data-zoom="${esc(zsrc)}" data-alt="${esc(r.ev.map || "")}" title="${esc(t("seeFullMap"))}">${mapImg(r.ev.id, "mapbig")}<span class="zhint">🔍 ${t("seeFullMap")}</span></button>
    <div class="maphead-txt">
      <span class="bn">${r.gm && !modeMeta(r.ev.mode) ? img(`game-modes/regular/${r.gm}.png`, 40, "mi") : modeIcon(r.ev.mode, 40)}<span class="muted">${esc(modeName(r.ev.mode))}</span></span>
      <h2>${mapNm2(r.ev.map || "")}</h2>
      ${String(r.ev.mode).toLowerCase() === "tagteam" ? tagTeamInfo(stats) : ""}
      <div class="chips">${info.env ? `<span class="tag">${t("envL")}: ${esc(envName(info.env))}</span>` : ""}${inRot ? `<span class="tag hot">${esc(timeLeft(r))}</span><span class="tag">${t("ends")} ${when(parseBT(r.end))}</span>` : `<span class="tag">${r.off ? t("mapOff") : t("notInRotation")}</span>${r.last ? `<span class="tag">${t("lastSeen", { d: fmtDate(r.last) })}</span>` : ""}`}</div>
      ${inRot ? `<h3 style="margin-top:16px">${t("forYou")}</h3>` : ""}
      ${!inRot ? "" : sug.length ? sug.map(c => `<a class="sugrow" href="#brawler-${c.b.id}">${brImg(c.b, 40)}<div><b>${esc(c.b.nice)}</b><small class="muted">${c.why.slice(0, 2).map(esc).join(" · ")}</small></div></a>`).join("") : `<p class="muted">—</p>`}
      <h3 style="margin-top:16px">${t("yourMapGames")}</h3>
      ${mine.length ? `<div class="chips"><span class="tag">${mine.length} ${t("gamesN")}</span><span class="tag">${winPct(mine)} % ${t("winRate")}</span><span class="tag ${sumTc > 0 ? "p" : ""}">${sign(sumTc)} ${t("trophies")}</span></div>
        <div style="margin-top:8px">${byB.slice(0, 5).map(z => hbar(pretty(z.n), z.wr, z.wr + " %", z.a.length, brLink({ id: z.id || brId({ name: z.n }) }, brImg({ name: z.n, id: z.id }, 22)))).join("")}</div>` : `<p class="muted">${t("noMapGames")}</p>`}
    </div>
  </div>
  <div class="cols">
    <div class="box"><div class="row"><h3 style="margin:0">${t("mapBest2")}</h3>${ptypeSeg()}</div><div class="row" style="margin-top:8px">
      <div class="seg"><button class="chip" data-msrc="pros" aria-pressed="${src !== "com"}">${t("srcPros")}</button><button class="chip" data-msrc="com" aria-pressed="${src === "com"}">${t("srcCom")}</button></div></div>
      <p class="muted small">${src === "com" ? (com?.n >= 20 ? t("comMapNote", { n: fmt(com.n) }) : t("comModeNote", { n: fmt(comMode?.n || 0) })) : pk.useMap ? t("onMapNote") : t("onModeNote")}</p>
      ${list.length ? list.slice(0, n).map(x => { const id = brId(x); return `<div class="hbw">${hbar(pretty(x.name), Math.round(x.w / x.n * 100), Math.round(x.w / x.n * 100) + " %", x.n, id ? brLink({ id }, brImg(x, 24)) : brImg(x, 24))}${owned.has(String(x.name).toUpperCase()) ? "" : `<span class="nl">${t("notUnlocked")}</span>`}</div>`; }).join("") : `<p class="muted">${t("noPicks")}</p>`}
      <div class="morebar">${list.length > n ? `<button data-mapn="${n + 8}">${t("seeMore", { n: Math.min(8, list.length - n) })}</button>` : ""}${n > 8 ? `<button data-mapn="8">${t("seeLess")}</button>` : ""}</div>
    </div>
    <div class="box"><h3>${t("mapData")}</h3>
      <div class="kv"><span>${t("modeL")}</span><b class="cell-i">${modeIcon(r.ev.mode, 20)}${esc(modeName(r.ev.mode))}</b></div>
      ${info.env ? `<div class="kv"><span>${t("envL")}</span><b>${esc(envName(info.env))}</b></div>` : ""}
      <div class="kv"><span>${t("proGamesMap")}</span><b>${fmt((D.proSum?.byMap?.[r.ev.map]?.top || []).reduce((a, x) => a + x.n, 0))}</b></div>
      <div class="kv"><span>${t("comGamesMap")}</span><b>${fmt(com?.n || 0)}</b></div>
      <div class="kv"><span>${t("pickTop")}</span><b>${list[0] ? `${brN(list[0], `<span class="cell-i">${brImg(list[0], 22)}${esc(pretty(list[0].name))}</span>`)}` : "—"}</b></div>
      ${info.link ? `<p class="small" style="margin-top:12px"><a href="${esc(info.link)}" target="_blank" rel="noopener">${t("mapOnBrawlify")} ↗</a></p>` : ""}
      <p class="muted small">${t("mapDataNote")}</p>
    </div>
  </div>`;
}

// ───────── vista: historial (más clara) ─────────
function vHistorial2() {
  const days = Object.keys(hist.days || {}).sort();
  const intro = `<div class="box hintro"><p>${t("histIntro")}</p></div>`;
  if (!days.length) return `<h2>${t("history")}</h2>${intro}<div class="empty">${t("histEmpty")}</div>`;
  const tot = days.map(d => hist.days[d].total);
  const deltas = days.map((d, i) => i ? tot[i] - tot[i - 1] : null);
  const at = n => tot[Math.max(0, tot.length - 1 - n)];
  const last = tot[tot.length - 1];
  const bestI = deltas.reduce((bi, v, i) => v != null && (bi < 0 || v > deltas[bi]) ? i : bi, -1);
  const d30 = days.slice(-30), mx = Math.max(1, ...d30.map(d => Math.abs(deltas[days.indexOf(d)] || 0)));
  const selB = settings.histBr && brawlers().some(b => String(b.id) === String(settings.histBr)) ? String(settings.histBr) : "";
  const bdays = selB ? days.filter(d => hist.days[d].b?.[selB] != null) : [];
  const ref = days[Math.max(0, days.length - 8)];
  const top = brawlers().map(b => ({ b, d: b.trophies - (hist.days[ref]?.b?.[b.id] ?? b.trophies) })).filter(x => x.d).sort((a, b) => b.d - a.d).slice(0, 8);
  const st = (v, l) => `<div class="st"><b class="${v > 0 ? "up" : v < 0 ? "down" : ""}">${v == null ? "—" : sign(v)}</b><span>${l}</span></div>`;
  return `<h2>${t("history")}</h2>${intro}
  <div class="stats">
    ${st(days.length > 1 ? last - at(1) : null, t("hToday"))}${st(days.length > 1 ? last - at(7) : null, t("h7"))}${st(days.length > 1 ? last - at(30) : null, t("h30"))}
    <div class="st"><b>${bestI > 0 ? sign(deltas[bestI]) : "—"}</b><span>${bestI > 0 ? t("hBest", { d: dayLbl(days[bestI]) }) : t("hBestNone")}</span></div>
  </div>
  <div class="box"><h3>${t("hPerDay")}</h3>
    ${d30.length > 1 ? `<div class="vbz">${["pos", "neg"].map(side => `<div class="vb" style="height:100%;padding:0;${side === "neg" ? "align-items:flex-start" : ""}">${d30.map(d => { const v = deltas[days.indexOf(d)] || 0; return `<div style="justify-content:${side === "neg" ? "flex-start" : "flex-end"}">${side === "pos" && v > 0 ? `<i style="height:${v / mx * 100}%" title="${esc(dayLbl(d))}: ${sign(v)}"></i>` : side === "neg" && v < 0 ? `<i class="neg" style="height:${-v / mx * 100}%" title="${esc(dayLbl(d))}: ${sign(v)}"></i>` : ""}</div>`; }).join("")}</div>`).join("")}</div>
    <div class="vb" style="height:auto;padding:0">${d30.map((d, i) => `<div><span>${i % 3 ? "" : new Date(d + "T12:00").getDate()}</span></div>`).join("")}</div>` : `<p class="muted">${t("comeBack")}</p>`}
  </div>
  <div class="box" style="margin-top:20px"><h3>${t("perDayTotal")}</h3>${lineChart("total", days.map(dayLbl), tot)}</div>
  <div class="box" style="margin-top:20px"><div class="row"><h3 style="margin:0">${t("hBrawler")}</h3>
    <select id="histBr" aria-label="${t("brawler")}"><option value="">${t("pickBrawler")}</option>${[...brawlers()].sort((a, b) => a.nice.localeCompare(b.nice)).map(b => `<option value="${b.id}" ${String(b.id) === selB ? "selected" : ""}>${esc(b.nice)}</option>`).join("")}</select>${selB ? ` <a class="blink small" href="#brawler-${esc(selB)}">${t("openBrawler")} →</a>` : ""}</div>
    ${selB ? lineChart("hb" + selB, bdays.map(dayLbl), bdays.map(d => hist.days[d].b[selB]), "#ff3d7f") : `<p class="muted">${t("hBrawlerHelp")}</p>`}</div>
  <div class="cols" style="margin-top:20px">
    <div class="box"><h3>${t("lastDays")}</h3><table class="tbl"><thead><tr><th>${t("day")}</th><th class="n">${t("totalTrophies")}</th><th class="n">${t("change")}</th></tr></thead><tbody>${days.slice(-14).reverse().map(d => { const i = days.indexOf(d), dt = deltas[i]; return `<tr><td>${new Date(d + "T12:00").toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" })}</td><td class="n">${fmt(tot[i])}</td><td class="n ${dt > 0 ? "up" : dt < 0 ? "down" : ""}">${dt == null ? "—" : sign(dt)}</td></tr>`; }).join("")}</tbody></table></div>
    <div class="box"><h3>${t("weekTop")}</h3>${top.length ? `<table class="tbl"><tbody>${top.map(x => `<tr><td>${brLink(x.b, `<span class="cell-i">${brImg(x.b, 26)}${esc(x.b.nice)}</span>`)}</td><td class="n ${x.d > 0 ? "up" : "down"}">${sign(x.d)}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">${t("notEnough")}</p>`}</div>
  </div>`;
}

// ───────── club: semana ─────────
function clubWeek(c, id) {
  const w = got("clubW:" + id, "data/clubs/" + encodeURIComponent(id) + "-week.json", null);
  if (w === undefined) return "";
  if (!w) return `<div class="box" style="margin-bottom:20px"><h3>${t("clubWeek")}</h3><p class="muted">${t("clubWeekSoon")}</p></div>`;
  const rows = c.members.map(m => ({ m, s: w.members?.[m.tag] })).filter(x => x.s);
  if (!rows.length) return "";
  const byTc = [...rows].sort((a, b) => (b.s.tc7 - a.s.tc7) || (b.s.w7 - a.s.w7));
  const mvp = byTc[0], active = [...rows].sort((a, b) => b.s.g7 - a.s.g7)[0], wr = rows.filter(x => x.s.g7 >= 10).sort((a, b) => b.s.w7 / b.s.g7 - a.s.w7 / a.s.g7)[0];
  const card = (lbl, x, val) => x ? `<div class="mvp"><span class="muted small">${lbl}</span><div class="cell-i">${pIcon(x.m.icon, 36)}<b>${nameBtn(x.m.tag, x.m.name)}</b></div><span class="big2">${val}</span></div>` : "";
  return `<div class="box" style="margin-bottom:20px"><h3>${t("clubWeek")}</h3>
    <div class="mvpg">${card("🏆 " + t("mvp"), mvp, sign(mvp.s.tc7))}${card("⚔️ " + t("mostActive"), active, active.s.g7 + " " + t("gamesN"))}${wr ? card("🎯 " + t("bestWr"), wr, Math.round(wr.s.w7 / wr.s.g7 * 100) + " %") : ""}</div>
    <div class="scroll" style="margin-top:12px"><table class="tbl cwk"><thead><tr><th>#</th><th>${t("player")}</th><th class="n">${t("week")}: ${t("trophiesCap")}</th><th class="n">${t("gamesN")}</th><th class="n">${t("winRate")}</th><th class="n">${t("today")}</th><th>${t("plays")}</th></tr></thead><tbody>
    ${byTc.map((x, i) => `<tr class="${x.m.tag === P.tag ? "me" : ""}"><td>${i + 1}</td><td><span class="cell-i">${pIcon(x.m.icon, 26)}${nameBtn(x.m.tag, x.m.name)}</span></td><td class="n ${x.s.tc7 > 0 ? "up" : x.s.tc7 < 0 ? "down" : ""}">${sign(x.s.tc7)}</td><td class="n">${x.s.g7}</td><td class="n">${x.s.g7 ? Math.round(x.s.w7 / x.s.g7 * 100) + " %" : "—"}</td><td class="n">${x.s.g1 ? sign(x.s.tc1) : "—"}</td><td>${x.s.fav ? brN(x.s.fav, `<span class="cell-i">${brImg({ name: x.s.fav }, 22)}${esc(pretty(x.s.fav))}</span>`) : "—"}</td></tr>`).join("")}
    </tbody></table></div><p class="muted small">${t("clubWeekNote")}</p></div>`;
}

// ───────── tarjeta para compartir ─────────
async function shareCard() {
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const load = (src, cors) => new Promise(res => { const im = new Image(); if (cors) im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  try { await document.fonts.load('80px "Lilita One"'); } catch {}
  const top3 = [...brawlers()].sort((a, b) => b.trophies - a.trophies).slice(0, 3);
  const logo = await load("icon.svg");
  const pics = imgs() ? await Promise.all([P.icon ? load(`${CDN}/profile-icons/regular/${P.icon}.png`, true) : null, ...top3.map(b => load(`${CDN}/brawlers/borderless/${b.id}.png`, true))]) : [];
  const draw = withPics => {
    const x = cv.getContext("2d"), F = 'Nunito, system-ui, sans-serif', T = '"Lilita One", Impact, sans-serif';
    const rr = (px, py, w, h, r, fill) => { x.beginPath(); x.roundRect(px, py, w, h, r); x.fillStyle = fill; x.fill(); };
    x.fillStyle = "#141b3a"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#1e2860"; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(980 - i * 40, 120 + i * 30, 240 - i * 22, 0, 7); x.globalAlpha = .08; x.fill(); } x.globalAlpha = 1;
    if (logo) x.drawImage(logo, 70, 64, 96, 96);
    x.fillStyle = "#ffc21a"; x.font = `64px ${T}`; x.fillText(t("appName"), 190, 132);
    let ix = 70; if (withPics && pics[0]) { x.save(); x.beginPath(); x.roundRect(70, 210, 150, 150, 28); x.clip(); x.drawImage(pics[0], 70, 210, 150, 150); x.restore(); ix = 250; }
    x.fillStyle = "#fff"; x.font = `84px ${T}`; x.fillText(clean(P.name).slice(0, 18), ix, 290);
    x.fillStyle = "#c9cbe6"; x.font = `700 38px ${F}`; x.fillText(`${P.tag}${P.club ? " · " + clean(P.club.name).slice(0, 22) : ""}`, ix, 345);
    const tiles = [[fmt(P.trophies), t("totalTrophies")], [fmt(P.totalPrestige ?? brawlers().reduce((s, b) => s + prest(b.trophies), 0)), t("totalPrestige")], [P.ranked ? league(P.ranked.name) : "—", t("rankedNow")], [fmt((P.soloWins || 0) + (P.duoWins || 0) + (P.wins3v3 || 0)), t("winsTotal")]];
    tiles.forEach(([v, l], i) => { const tx = 70 + (i % 2) * 480, ty = 420 + Math.floor(i / 2) * 210; rr(tx, ty, 460, 185, 32, i ? "#1e2860" : "#ffc21a"); x.fillStyle = i ? "#fff" : "#141b3a"; x.font = `${String(v).length > 9 ? 58 : 72}px ${T}`; x.fillText(String(v), tx + 34, ty + 100); x.font = `800 30px ${F}`; x.fillStyle = i ? "#c9cbe6" : "#141b3a"; x.fillText(l, tx + 34, ty + 150); });
    x.fillStyle = "#fff"; x.font = `52px ${T}`; x.fillText(t("topBrawlers"), 70, 880);
    top3.forEach((b, i) => { const ty = 905 + i * 106; rr(70, ty, 940, 92, 24, "#1e2860"); let tx = 100; if (withPics && pics[i + 1]) { x.drawImage(pics[i + 1], 92, ty + 8, 76, 76); tx = 190; } x.fillStyle = "#fff"; x.font = `800 40px ${F}`; x.fillText(`${i + 1}. ${b.nice}`, tx, ty + 60); x.fillStyle = "#ffc21a"; x.font = `52px ${T}`; const s = fmt(b.trophies); x.fillText(s, 980 - x.measureText(s).width, ty + 64); });
    x.fillStyle = "#ff3d7f"; x.fillRect(0, H - 70, W, 70); x.fillStyle = "#fff"; x.font = `800 28px ${F}`; x.fillText(location.host + location.pathname, 70, H - 26);
    x.fillStyle = "#8f93b8"; x.font = `600 22px ${F}`; x.fillText(t("unofficial"), 70, H - 88);
  };
  draw(true);
  let blob = await new Promise(r => { try { cv.toBlob(r, "image/png"); } catch { r(null); } });
  if (!blob) { draw(false); blob = await new Promise(r => cv.toBlob(r, "image/png")); }
  const url = URL.createObjectURL(blob), file = new File([blob], "copa-a-copa.png", { type: "image/png" });
  const box = $("sharebox");
  box.hidden = false;
  box.innerHTML = `<div class="sharein"><img src="${url}" alt="${esc(t("shareCard"))}"><div class="row" style="justify-content:center;margin-top:12px">
    ${navigator.canShare?.({ files: [file] }) ? `<button class="hot" id="doShare">${t("share")}</button>` : ""}<a class="btnl pri" href="${url}" download="copa-a-copa-${esc(P.tag.replace("#", ""))}.png">${t("download")}</a><button id="closeShare">${t("close")}</button></div></div>`;
  shareCard.file = file;
}

// ───────── legal, privacidad y fuentes ─────────
const LEGAL = {
  es: `<h2>Legal, privacidad y fuentes</h2>
  <div class="box legal"><h3>Aviso</h3><p>Copa a Copa es una web hecha por un fan, gratuita y sin ánimo de lucro. <b>No está afiliada, respaldada, patrocinada ni aprobada por Supercell</b>, y Supercell no es responsable de ella. Brawl Stars, sus nombres, personajes, imágenes y demás material son propiedad de Supercell y se usan según su <a href="https://www.supercell.com/fan-content-policy" target="_blank" rel="noopener">Política de contenido de fans</a>, sin modificarlos.</p></div>
  <div class="box legal"><h3>De dónde salen los datos</h3><ul>
    <li><b>API oficial de Brawl Stars</b> (Supercell): perfiles, brawlers, partidas, clubes, rankings y rotación de eventos. Son datos públicos del juego.</li>
    <li><b>Proxy de RoyaleAPI</b>: intermediario con IP fija para poder usar la API oficial.</li>
    <li><b>BrawlAPI y CDN de Brawlify</b>: descripciones de brawlers, gadgets y habilidades, información de mapas y modos, e imágenes del juego.</li>
    <li><b>Estadísticas propias</b>: la tier list, el meta, los counters y los porcentajes se calculan con las partidas que recoge la web (mejores jugadores del ranking, miembros de clubes seguidos, jugadores de la web y el rastreo de partidas de la comunidad). Se descartan los bots. No son cifras oficiales.</li>
    <li><b>Brawl Stars Wiki</b> (Fandom, en inglés y en español): estadísticas de los brawlers y nombres y textos oficiales en español. Su contenido tiene licencia CC BY-SA.</li>
    <li><b>decapi.me</b>: comprueba si un canal de Twitch está en directo.</li>
    <li>La tier list del parche resume tier lists públicas de terceros, citadas en la pestaña Meta. El resumen de mejoras y nerfeos es de elaboración propia a partir de las notas del parche publicadas.</li></ul></div>
  <div class="box legal"><h3>Privacidad</h3><ul>
    <li>No hay registro, cuentas, cookies de seguimiento, publicidad ni analítica.</li>
    <li>Tus metas, tareas, favoritos, coleccionables, idioma y ajustes se guardan <b>solo en tu dispositivo</b> (almacenamiento local del navegador). Puedes borrarlos limpiando los datos del sitio.</li>
    <li>Al buscar un tag, la web pide sus datos públicos a la API a través del servidor de la app (Cloudflare), que guarda la respuesta 1 minuto en memoria para ahorrar peticiones. No guarda quién la pidió.</li>
    <li>Los tags configurados en el proyecto se descargan automáticamente y sus datos públicos se publican en esta web (perfil, partidas e historial de copas).</li>
    <li><b>Rastreo de partidas:</b> para las estadísticas de la comunidad, la web consulta historiales públicos de jugadores que aparecen en otras partidas. De esas partidas solo se guardan <b>totales anónimos</b> (qué brawlers se jugaron, en qué modo y mapa, y si ganaron). Los tags solo se guardan en una lista interna de pendientes (en el almacén de datos del proyecto en GitHub) para no repetir consultas; la web no muestra perfiles ni nombres de esos jugadores. Las partidas se borran a los 8 días.</li>
    <li>Las partidas que se guardan de los jugadores seguidos incluyen los brawlers, copas y nivel de sus compañeros y rivales, sin sus tags ni nombres.</li>
    <li>Si eres jugador y quieres que tu tag no se rastree, escríbelo en el repositorio de GitHub del proyecto y se excluirá.</li>
    <li>GitHub (alojamiento), Cloudflare (servidor) y Brawlify (imágenes) pueden registrar datos técnicos como tu IP según sus propias políticas de privacidad.</li></ul></div>
  <div class="box legal"><h3>Condiciones de uso</h3><ul>
    <li>La web se ofrece tal cual, gratis y sin garantías: los datos pueden tener retrasos o errores y las estimaciones (partidas que faltan, sugerencias, tier list) son orientativas.</li>
    <li>No se cobra nada ni se venden ventajas. Úsala para consultar y mejorar tu juego, no para acosar o suplantar a otros jugadores.</li>
    <li>El código es abierto en GitHub. Si eres titular de algún contenido y quieres que se retire, abre un aviso en el repositorio.</li></ul>
    <p class="muted small">Contacto: <a href="https://github.com/youniversesvideo/copa-a-copa/issues" target="_blank" rel="noopener">github.com/youniversesvideo/copa-a-copa/issues</a> · Última actualización: 11 de diciembre de 2026.</p></div>`,
  en: `<h2>Legal, privacy and sources</h2>
  <div class="box legal"><h3>Notice</h3><p>Cup by Cup is a free, non-commercial fan-made site. <b>It is not affiliated with, endorsed, sponsored or approved by Supercell</b>, and Supercell is not responsible for it. Brawl Stars and its names, characters, images and other material belong to Supercell and are used, unmodified, under its <a href="https://www.supercell.com/fan-content-policy" target="_blank" rel="noopener">Fan Content Policy</a>.</p></div>
  <div class="box legal"><h3>Where the data comes from</h3><ul>
    <li><b>Official Brawl Stars API</b> (Supercell): profiles, brawlers, battles, clubs, rankings and event rotation. Public game data.</li>
    <li><b>RoyaleAPI proxy</b>: fixed-IP relay needed to use the official API.</li>
    <li><b>BrawlAPI and the Brawlify CDN</b>: brawler, gadget and Star Power descriptions, map and mode info, and game images.</li>
    <li><b>Our own stats</b>: tier list, meta, counters and percentages are calculated from the battles this site collects (top-ranked players, members of followed clubs, the site's players and the community match crawl). Bots are excluded. They are not official figures.</li>
    <li><b>Brawl Stars Wiki</b> (Fandom, English and Spanish): brawler stats and official Spanish names and texts. Its content is licensed CC BY-SA.</li>
    <li><b>decapi.me</b>: checks whether a Twitch channel is live.</li>
    <li>The patch tier list summarises third-party public tier lists, credited in the Meta tab. The buffs and nerfs summary is our own, based on the published patch notes.</li></ul></div>
  <div class="box legal"><h3>Privacy</h3><ul>
    <li>No sign-up, accounts, tracking cookies, ads or analytics.</li>
    <li>Your goals, tasks, favourites, collectibles, language and settings are stored <b>only on your device</b> (browser local storage). Clearing the site's data removes them.</li>
    <li>When you look up a tag, the site requests its public data through the app's server (Cloudflare), which keeps the response in memory for 1 minute. It doesn't store who asked.</li>
    <li>Tags configured in the project are downloaded automatically and their public data is published on this site (profile, battles and trophy history).</li>
    <li><b>Match crawl:</b> for community stats, the site reads public battle logs of players who appear in other matches. Only <b>anonymous totals</b> are kept (which brawlers were played, in which mode and map, and whether they won). Tags are only kept in an internal queue (in the project's data store on GitHub) to avoid repeat requests; the site shows no profiles or names of those players. Matches are deleted after 8 days.</li>
    <li>Saved battles of followed players include their teammates' and opponents' brawlers, trophies and power level, without their tags or names.</li>
    <li>If you're a player and don't want your tag crawled, say so in the project's GitHub repository and it will be excluded.</li>
    <li>GitHub (hosting), Cloudflare (server) and Brawlify (images) may log technical data such as your IP under their own privacy policies.</li></ul></div>
  <div class="box legal"><h3>Terms of use</h3><ul>
    <li>The site is provided as is, for free and without warranty: data can be delayed or wrong, and estimates (games left, suggestions, tier list) are guidance only.</li>
    <li>Nothing is charged and no advantages are sold. Use it to check and improve your play, not to harass or impersonate other players.</li>
    <li>The code is open on GitHub. If you own any content and want it removed, open an issue in the repository.</li></ul>
    <p class="muted small">Contact: <a href="https://github.com/youniversesvideo/copa-a-copa/issues" target="_blank" rel="noopener">github.com/youniversesvideo/copa-a-copa/issues</a> · Last updated: 11 December 2026.</p></div>`
};
const vLegal = () => LEGAL[L()] || LEGAL.es;

// ───────── instalar como app ─────────
let installEvt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; chrome(); });
window.addEventListener("appinstalled", () => { installEvt = null; toast("✓ " + t("installed"), "ok"); chrome(); });
async function doInstall() {
  if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch {} installEvt = null; chrome(); return; }
  const box = $("sharebox"); box.hidden = false;
  box.innerHTML = `<div class="sharein"><h3>${t("installTitle")}</h3><p>${isIOS() ? t("installIOS") : t("installOther")}</p><div class="row" style="justify-content:flex-end"><button id="closeShare">${t("close")}</button></div></div>`;
}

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
}
document.addEventListener("click", e => {
  const bg = e.target.closest("[data-brgo]");
  if (bg && bg.dataset.brgo) { e.preventDefault(); e.stopPropagation(); location.hash = "#brawler-" + bg.dataset.brgo; return; }
  const lvb = e.target.closest("[data-lvl]");
  if (lvb) { const box = lvb.closest("[data-statbox]"), l = +lvb.dataset.lvl; box.querySelectorAll("[data-lvl]").forEach(x => x.setAttribute("aria-pressed", x === lvb)); box.querySelectorAll("[data-base]").forEach(x => { x.textContent = fmt(Math.round(+x.dataset.base * (1 + 0.1 * (l - 1)))); }); box.querySelectorAll("[data-basew]").forEach(x => { x.style.width = Math.round((1 + 0.1 * (l - 1)) / 2 * 100) + "%"; }); return; }
  const zb = e.target.closest("[data-zoom]");
  if (zb) { e.preventDefault(); zoomImg(zb.dataset.zoom, zb.dataset.alt); return; }
  if (e.target.closest("#zoombox")) $("zoombox").hidden = true;
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("zoombox") && !$("zoombox").hidden) $("zoombox").hidden = true; });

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
  return `<div class="box" style="margin-bottom:20px"><div class="row"><h3 style="margin:0">🔴 ${t("streamsTitle")}</h3><a class="small" href="https://www.twitch.tv/directory/category/brawl-stars" target="_blank" rel="noopener">${t("allStreams")} ↗</a></div>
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
      ${bs.length ? `<ul class="ev">${bs.slice(0, 8).map(b => `<li><div class="li-i">${brLink(b.br, brImg(b.br, 30))}<div><b>${brLink(b.br, esc(pretty(b.br.name)))} · ${esc(modeName(modeOf(b)))}</b><small>${when(parseBT(b.t))}${b.ev?.map ? ` · ${b.ev.id ? `<a class="blink" href="#map-${esc(b.ev.id)}">${esc(mapNm(b.ev.map))}</a>` : esc(mapNm(b.ev.map))}` : ""}</small></div></div><span class="pill ${isWin(b) ? "si" : "no"}">${b.tc != null ? sign(b.tc) : isWin(b) ? t("win") : t("loss")}</span></li>`).join("")}</ul>` : `<p class="muted">—</p>`}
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
const MY_V = (document.querySelector('script[src*="app.js"]')?.src.match(/v=([^&]+)/) || [])[1] || "";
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
{ let mini = false; const onSc = () => { const m = window.scrollY > 60; if (m !== mini) { mini = m; document.querySelector(".top")?.classList.toggle("mini", m); } }; window.addEventListener("scroll", onSc, { passive: true }); }


// ───────── estado de las fuentes ─────────
const SRC = { api: "API oficial de Brawl Stars (vía RoyaleAPI)", pros: "Rankings y partidas de pros", crawl: "Rastreo de partidas (comunidad)", brawlapi: "BrawlAPI (mapas y modos)", wiki: "Brawl Stars Wiki (estadísticas y textos)", cdn: "Imágenes (Brawlify, con copia local)" };
const SRC_EN = { api: "Official Brawl Stars API (via RoyaleAPI)", pros: "Pro rankings and matches", crawl: "Match crawl (community)", brawlapi: "BrawlAPI (maps and modes)", wiki: "Brawl Stars Wiki (stats and texts)", cdn: "Images (Brawlify, with local copy)" };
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

// ───────── subpestañas ─────────
const GROUPS = { mapas: ["mapas", "mapasall"], mapasall: ["mapas", "mapasall"], perfil: ["perfil", "historial"], historial: ["perfil", "historial"], brawlers: ["brawlers", "coleccion"], coleccion: ["brawlers", "coleccion"], meta: ["meta", "guias"], guias: ["meta", "guias"] };
const subnav = v => GROUPS[v] ? `<nav class="subnav">${GROUPS[v].map(k => `<a href="#${k}" aria-current="${k === v ? "page" : "false"}">${t("sub." + k)}</a>`).join("")}</nav>` : "";

// ───────── render y navegación ─────────
const VIEWS = { hoy: vHoy, perfil: vPerfil, metas: vMetas, brawlers: vBrawlers, analisis: vAnalisis, club: vClub, coleccion: vColeccion, pros: vPros, meta: vMeta, guias: vGuias, historial: vHistorial2, ajustes: vAjustes, mapas: vMapas, brawler: vBrawler, map: vMap, legal: vLegal, pro: vPro, mapasall: vMapasAll };
const TABS = ["hoy", "perfil", "metas", "brawlers", "analisis", "meta", "mapas", "club", "pros"];
const PARENT = { historial: "perfil", coleccion: "brawlers", guias: "meta", brawler: "brawlers", map: "mapas", mapasall: "mapas", pro: "pros" };
const BNAV = ["hoy", "metas", "brawlers", "analisis"];
function route() { const v = (location.hash || "#hoy").slice(1); const m = v.match(/^brawler-(\d+)$/); if (m) { selBr = m[1]; return "brawler"; } const mp = v.match(/^map-(\d+)$/); if (mp) { selMap = mp[1]; return "map"; } const cm = v.match(/^club-([0-9A-Z]+)$/i); if (cm) { selClub = cm[1].toUpperCase(); selClubOf = null; return "club"; } const co = v.match(/^clubof-([0-9A-Z]+)$/i); if (co) { selClubOf = co[1].toUpperCase(); selClub = null; return "club"; } const pm = v.match(/^pro-([0-9A-Z]+)$/i); if (pm) { selPro = pm[1].toUpperCase(); return "pro"; } if (v === "club") { selClub = null; selClubOf = null; } return VIEWS[v] ? v : "hoy"; }
function chrome() {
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
  $("whoRest").innerHTML = P ? ` · ${fmt(P.trophies)} ${t("trophies")}${P.club ? " · " + clubLink(P.club, esc(clean(P.club.name))) : ""}` : "";
  $("player").hidden = !!viewTag || (meta?.players || []).length < 2;
}
function render() {
  const v = route();
  chrome();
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
  if (d.gtoggle) { const g = window.CONTENT?.guides?.[L()] || []; const o = new Set(Array.isArray(settings.guidesOpen) ? settings.guidesOpen : [settings.guide || g[0]?.id]); o.has(d.gtoggle) ? o.delete(d.gtoggle) : o.add(d.gtoggle); settings.guidesOpen = [...o]; saveSettings(); const y = b.getBoundingClientRect().top; render(); const nb = document.querySelector(`[data-gtoggle="${CSS.escape(d.gtoggle)}"]`); if (nb) { window.scrollBy(0, nb.getBoundingClientRect().top - y); nb.focus({ preventScroll: true }); } return; }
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
  if (e.target.id === "myProfForm") {
    e.preventDefault();
    const inp = $("myTagIn"), err = e.target.querySelector(".err"), id = normTag(inp.value);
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
function lobbyOf(b, me) {
  const bt = b.battle || {}, pb = p => p.brawler || p.brawlers?.[0];
  const row = p => { const x = pb(p); return x ? [x.name, x.trophies ?? null, x.power ?? null] : null; };
  let mine = null, opp = [], mates = [];
  if (bt.teams) {
    const ti = bt.teams.findIndex(t => t.some(p => p.tag === me));
    bt.teams.forEach((t, i) => t.forEach(p => { if (p.tag === me) mine = p; else (i === ti ? mates : opp).push(p); }));
  } else if (bt.players) { for (const p of bt.players) { if (p.tag === me) mine = p; else opp.push(p); } }
  const avg = (list, k) => { const v = list.map(pb).map(x => x?.[k]).filter(x => typeof x === "number"); return v.length ? Math.round(v.reduce((a, c) => a + c, 0) / v.length * 10) / 10 : null; };
  const out = { pw: pb(mine || {})?.power ?? null, lo: [avg(opp, "trophies"), avg(opp, "power"), opp.length], la: mates.length ? [avg(mates, "trophies"), avg(mates, "power")] : null };
  if (bt.teams && bt.teams.length === 2) { out.op = opp.map(row).filter(Boolean); out.mt = mates.map(row).filter(Boolean); }
  return out;
}
function slimApiBattle(b, tag) {
  const all = [...(b.battle?.players || []), ...((b.battle?.teams || []).flat())];
  const me = all.find(x => x.tag === "#" + tag), br = me?.brawler || me?.brawlers?.[0];
  return { t: b.battleTime, ev: { id: b.event?.id ?? null, mode: b.event?.mode || b.battle?.mode || null, map: b.event?.map || null }, mode: b.battle?.mode || b.event?.mode || null, type: b.battle?.type || null, result: b.battle?.result || null, rank: b.battle?.rank ?? null, tc: b.battle?.trophyChange ?? null, br: br ? { id: br.id, name: br.name, tr: br.trophies ?? null } : null, ...lobbyOf(b, "#" + tag) };
}
const slimApiClub = c => ({ tag: c.tag, name: c.name, badge: c.badgeId ?? null, description: c.description || "", type: c.type || null, trophies: c.trophies, requiredTrophies: c.requiredTrophies ?? null, members: (c.members || []).map(m => ({ tag: m.tag, name: m.name, role: m.role, trophies: m.trophies, icon: m.icon?.id ?? null })) });
function mergeB(a, b) { const m = new Map(); for (const x of [...a, ...b]) if (x?.t) m.set(x.t, x); const cut = Date.now() - 21 * 864e5; return [...m.values()].filter(x => parseBT(x.t).getTime() >= cut).sort((x, y) => y.t.localeCompare(x.t)); }
async function fetchLive(id) {
  const [pl, log] = await Promise.all([apiGet("players/" + id), apiGet("players/" + id + "/battlelog").catch(() => ({ items: [] }))]);
  return { P: slimApiPlayer(pl), battles: (log.items || []).map(b => slimApiBattle(b, id)) };
}

// ───────── carga de datos ─────────
let viewTag = null, liveAt = null, liveErr = null, liveBusy = false;
const cur = () => viewTag || settings.player;
const isTracked = tag => (meta?.players || []).some(p => p.tag === tag);
async function loadPlayer() {
  const tag = cur(); if (!tag) { render(); return; }
  const id = tag.replace("#", ""), tracked = isTracked(tag);
  liveAt = null; liveErr = null; cmpTag = null; closeN = 6; bulkMsg = "";
  for (const k of Object.keys(D)) if (k.startsWith("club")) delete D[k];
  if (tracked) {
    const dir = "data/" + encodeURIComponent(id) + "/";
    try { [P, battles, hist] = await Promise.all([getJSON(dir + "player.json"), getJSON(dir + "battles.json").catch(() => []), getJSON(dir + "history.json").catch(() => ({ days: {} }))]); }
    catch { P = null; }
  } else {
    P = ls.get("mc:p:" + id, null); battles = ls.get("mc:b:" + id, []); hist = ls.get("mc:h:" + id, { days: {} });
  }
  for (const b of P?.brawlers || []) ID_BY_NAME[String(b.name).toUpperCase()] = b.id;
  loadMy(); render();
  if (!API()) { if (!tracked) liveErr = "noapi"; render(); return; }
  liveBusy = true; chrome();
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
  refreshing = false; chrome();
  const next = meta?.updatedAt ? Math.max(1, Math.round((new Date(meta.updatedAt).getTime() + 20 * 60e3 - Date.now()) / 60000)) : 20;
  if (liveAt) toast("✓ " + t("refLive"), "ok");
  else if (liveErr === "neterr") toast(t("liveFail"), "bad");
  else toast(meta?.updatedAt !== before ? "✓ " + t("refNew") : "✓ " + t("refSame", { n: next }), "ok");
  $("upd").classList.add("flash"); setTimeout(() => $("upd").classList.remove("flash"), 1600);
}
function toast(msg, kind = "") { const el = $("toast"); el.textContent = msg; el.className = "toast " + kind; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => el.hidden = true, 5000); }
async function init() {
  chrome();
  try { meta = await getJSON("data/meta.json"); } catch { meta = null; }
  try { rotation = await getJSON("data/rotation.json"); } catch { rotation = []; }
  try { if (!D.cat) D.cat = await getJSON("data/brawlers.json"); for (const b of D.cat || []) ID_BY_NAME[String(b.name).toUpperCase()] = b.id; } catch {}
  try { if (!D.modes) D.modes = await getJSON("data/gamemodes.json"); } catch { D.modes = {}; }
  await loadEs();
  try { if (!D.namesEs) D.namesEs = await getJSON("data/names-es.json"); } catch { D.namesEs = null; }
  const players = meta?.players || [];
  const urlTag = new URLSearchParams(location.search).get("tag");
  if (!settings.player || (!players.some(p => p.tag === settings.player) && !settings.ownTag)) { settings.player = players[0]?.tag || settings.player; saveSettings(); }
  if (urlTag && !init.urlDone) { init.urlDone = true; const id = normTag(urlTag); if (TAG_RE.test(id) && "#" + id !== settings.player) viewTag = "#" + id; }
  const sel = $("player");
  if (players.length > 1) { sel.hidden = false; sel.innerHTML = players.map(p => `<option value="${esc(p.tag)}" ${p.tag === settings.player ? "selected" : ""}>${esc(p.name)}</option>`).join(""); }
  await loadPlayer();
}
init();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
