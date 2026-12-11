// Contenido editable de Copa a Copa: guías (ES/EN) y tier list manual.
// Las guías son texto propio. Para añadir una, copia un bloque y cambia id, título y cuerpo.
// Iconos propios de las guías (mismo estilo que el logo: ficha amarilla, trazo azul noche y acento rosa).
const ICON = inner => `<svg class="gicon" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="12" fill="#ffc21a"/><g fill="none" stroke="#141b3a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
const ICONS = {
  prestigio: ICON('<path d="M16 13h16v7c0 6.5-3.6 10-8 10.8-4.4-.8-8-4.3-8-10.8z"/><path d="M16 16h-3c0 4 1.8 6.3 4.6 6.8M32 16h3c0 4-1.8 6.3-4.6 6.8M24 30.8V35M19 37.5h10"/><path d="M24 6.8l1.3 2.7 3 .4-2.2 2 .5 3-2.6-1.4-2.6 1.4.5-3-2.2-2 3-.4z" fill="#ff3d7f" stroke="#ff3d7f" stroke-width="1.2"/>'),
  supervivencia: ICON('<circle cx="24" cy="24" r="14" stroke="#ff3d7f" stroke-dasharray="3 4.5"/><circle cx="24" cy="24" r="7.5"/><path d="M24 20.5v7M20.5 24h7"/><path d="M8.5 24h3.5M36 24h3.5M24 8.5V12M24 36v3.5" stroke="#ff3d7f"/>'),
  modos: ICON('<circle cx="24" cy="24" r="12.5"/><path d="M24 7.5v7M24 33.5v7M7.5 24h7M33.5 24h7"/><circle cx="24" cy="24" r="3.2" fill="#ff3d7f" stroke="#ff3d7f"/>'),
  nuevos: ICON('<path d="M24 39V22"/><path d="M24 25c-1-6.5-6-9.5-12.5-9.2.2 6.7 5 10 12.5 9.2z"/><path d="M24 22c1-6.5 6-9.5 12.5-9.2-.2 6.7-5 10-12.5 9.2z" stroke="#ff3d7f"/><path d="M17 39h14"/>'),
  ligas: ICON('<path d="M24 6l14 6v10c0 9-6 16-14 20-8-4-14-11-14-20V12z"/><path d="M24 15l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" stroke="#ff3d7f"/>'),
  mejoras: ICON('<path d="M24 40V14"/><path d="M15 23l9-9 9 9"/><path d="M14 40h20" stroke="#ff3d7f"/>'),
  glosario: ICON('<path d="M12 9h18a6 6 0 0 1 6 6v24H18a6 6 0 0 1-6-6z"/><path d="M18 17h12M18 24h12M18 31h7" stroke="#ff3d7f"/>'),
  app: ICON('<rect x="15" y="7" width="18" height="34" rx="4"/><path d="M21.5 36.5h5"/><path d="M19.5 19.5l3.2 3.2 6-6.2" stroke="#ff3d7f"/>')
};

window.CONTENT = {
  // Tier list manual (opcional). Déjala vacía para usar solo la calculada con datos de los pros.
  // Ejemplo: tiers: { S: ["MELODIE", "KENJI"], A: ["LOU"], B: [], C: [] }
  tierlist: {
    patch: "Diciembre 2026 · December 2026", updated: "2026-12-11",
    note: {
      es: "Resumen de varias tier lists públicas con datos de partidas reales (Brawl Time Ninja, Gamercraft, Brawl Planet, Brawl-Up, Voxel Updates, DraftMeta) a 11 de diciembre de 2026. Cambia con cada parche y cada balance.",
      en: "Summary of several public tier lists built from real match data (Brawl Time Ninja, Gamercraft, Brawl Planet, Brawl-Up, Voxel Updates, DraftMeta) as of 11 December 2026. It changes with every patch and balance update."
    },
    tiers: {
      S: ["THUNDER FROGS", "VINCE", "MANDY", "HANK", "COSMO", "STARR NOVA", "BOLT", "MR. P"],
      A: ["MELODIE", "JANET", "DAMIAN", "LOU", "AMBER", "WENDY", "CLANCY", "GALE", "CHESTER", "R-T"],
      B: ["NORI", "TRUNK", "JUJU", "DOUG", "PEARL", "OLLIE", "EMZ", "ASH", "MICO", "8-BIT", "GRIFF", "SPROUT", "SURGE"],
      C: []
    }
  },

  guides: {
    es: [
      {
        id: "prestigio", icon: ICONS.prestigio, title: "Copas y prestigios: cómo funcionan",
        body: `
<p>Cada brawler tiene sus propias copas. Desde febrero de 2026 ya no hay reinicio de temporada: en su lugar existen los <b>prestigios</b>.</p>
<ul>
<li><b>Prestigio 1</b> al llegar a <b>1000 copas</b> con un brawler; después, un nivel más cada 1000 (2000 = Prestigio 2, 3000 = Prestigio 3…). No hay tope.</li>
<li>Un nivel de prestigio <b>no se pierde</b> aunque luego bajes de copas.</li>
<li>Los hitos intermedios de cada brawler (como 500 y 750) siguen dando recompensas, así que conviene pasar por ellos con todos.</li>
</ul>
<p><b>Estrategia:</b> en vez de subir uno solo muy alto, lleva a varios brawlers cerca de 1000 y remátalos de uno en uno. En la pestaña <b>Metas</b>, «Meta para todos» con 1000 te dice cuántas partidas te faltan para cada uno.</p>`
      },
      {
        id: "supervivencia", icon: ICONS.supervivencia, title: "Subir copas en supervivencia",
        body: `
<ul>
<li><b>Empieza por los bordes.</b> Las cajas de los extremos suelen estar menos disputadas. Coge cubos de poder sin meterte en peleas al principio.</li>
<li><b>No seas el tercero en llegar… salvo para rematar.</b> Si dos jugadores pelean, espera a que uno quede débil y entra a terminar el combate.</li>
<li><b>Controla el gas.</b> Muévete hacia el centro antes de que el gas te obligue; llegar tarde te deja sin arbustos ni salida.</li>
<li><b>Guarda una huida.</b> Si tu brawler tiene un gadget o súper de movimiento, no lo gastes atacando cuando estés a poca vida.</li>
<li><b>No solo el 1.º suma copas</b> en individual: los primeros puestos también dan, y los últimos restan. Si vas mal de vida, sobrevivir unos segundos más puede valer más que arriesgarlo todo por ganar. En <b>Análisis → Puestos en supervivencia</b> ves cómo te va.</li>
<li><b>Elige brawlers que te funcionan.</b> En <b>Análisis → Por brawler</b> ves con cuáles ganas copas de verdad y con cuáles las pierdes.</li>
</ul>`
      },
      {
        id: "modos", icon: ICONS.modos, title: "Consejos rápidos por modo",
        body: `
<ul>
<li><b>Atrapagemas:</b> quien lleva las gemas no debe ir delante. Si tu equipo tiene ventaja, retroceded juntos y cuidad la cuenta atrás.</li>
<li><b>Balón Brawl:</b> pasa el balón antes de que te eliminen. Romper paredes cerca de la portería rival abre goles fáciles; cuidado con abrir la vuestra.</li>
<li><b>Atraco:</b> alterna entre atacar la caja fuerte y defender. Brawlers de mucho daño a estructuras deciden partidas.</li>
<li><b>Noqueo:</b> cada vida cuenta. Juega con tus compañeros, no te adelantes solo y aprovecha cuando el rival tenga a alguien caído.</li>
<li><b>Zona restringida:</b> no basta con matar; hay que estar dentro de la zona. Controla los arbustos cercanos.</li>
<li><b>Caza estelar:</b> no regales estrellas. Si vas ganando, juega a distancia y protege al que más estrellas tiene.</li>
</ul>
<p>Mira en <b>Meta</b> qué brawlers usan los mejores jugadores en cada modo y en el mapa de hoy.</p>`
      },
      {
        id: "ligas", icon: ICONS.ligas, title: "Clasificatoria: ligas y cómo subir",
        body: `
<p>La <b>clasificatoria</b> (Ranked) es el modo competitivo: partidas 3 contra 3 con <b>fase de selección y vetos</b>, mapas fijos de la temporada y puntos de clasificación (<b>elo</b>) en lugar de copas. Las temporadas duran un mes.</p>
<table class="gtab"><thead><tr><th>Liga</th><th>Escalones</th><th>Elo aprox. para entrar</th></tr></thead><tbody>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Bronze.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Bronce</td><td>I · II · III</td><td>0 · 250 · 500</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Silver.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Plata</td><td>I · II · III</td><td>750 · 1000 · 1250</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Gold.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Oro</td><td>I · II · III</td><td>1500 · 1750 · 2000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Diamond.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Diamante</td><td>I · II · III</td><td>2500 · 3000 · 3500</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Mythic.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Mítico</td><td>I · II · III</td><td>4000 · 4500 · 5000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Legendary.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Legendario</td><td>I · II · III</td><td>5500 · 6250 · 7000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Masters.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Maestros</td><td>I · II · III</td><td>9000 · 10 000 · 11 000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Pro.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Pro</td><td>único</td><td>≈ 11 250</td></tr>
</tbody></table>
<p class="muted small">Supercell no publica una tabla oficial de elo: son las cifras que recogen varias guías de la comunidad y pueden variar un poco.</p>
<ul>
<li><b>8 ligas y 22 escalones.</b> Cuanto más arriba, más elo hace falta por escalón (250 hasta Oro, 500 en Diamante y Mítico, 750 en Legendario y 1000 en Maestros).</li>
<li><b>Requisitos (desde la actualización de noviembre de 2026):</b> todos los brawlers que uses en clasificatoria tienen que estar a <b>nivel 11</b>, y desde Diamante necesitas tener <b>12 brawlers a nivel 11</b>. Además, la clasificatoria se desbloquea más tarde que antes.</li>
<li><b>Reinicio mensual:</b> desde Diamante bajas <b>2 escalones</b> al empezar la temporada (antes eran 6); Oro y Plata vuelven a Plata I y Bronce a Bronce I.</li>
<li><b>Cómo subir:</b> juega con amigos o tu club, prepara 2 o 3 brawlers por modo de la temporada, aprende qué se suele vetar y elige en función de lo que ya ha cogido el rival.</li>
</ul>
<p>Tu liga actual y la mejor que has tenido aparecen en <b>Perfil</b> con su icono.</p>`
      },
      {
        id: "mejoras", icon: ICONS.mejoras, title: "Mejoras: gadgets, estelares, hipercargas, equipamiento y buffies",
        body: `
<ul>
<li><b>Niveles de poder (1–11):</b> cada nivel sube la vida y el daño un 10 % del valor base, así que a nivel 11 un brawler tiene el doble que a nivel 1. En la ficha de cada brawler verás sus números a nivel 1 y a nivel 11.</li>
<li><b>Gadgets</b> (desde nivel 7): habilidad activa con usos limitados o recarga. Solo puedes llevar uno.</li>
<li><b>Habilidades estelares</b> (desde nivel 9): efecto pasivo. Solo puedes llevar una.</li>
<li><b>Hipercarga</b> (desde nivel 11): se carga atacando; al activarla tu súper se vuelve mucho más fuerte durante unos segundos y ganas velocidad, daño y escudo.</li>
<li><b>Equipamiento (gears):</b> pequeñas mejoras como más velocidad en arbustos o curación más rápida. Se llevan hasta dos.</li>
<li><b>Buffies</b> (desde diciembre de 2025): mejoran un gadget, una habilidad estelar o la hipercarga de un brawler concreto. Los de gadget y estelar añaden un efecto o refuerzan el que hay; el de hipercarga alarga 2 segundos su duración y mejora también el ataque principal. Se consiguen en la máquina de garra con monedas y puntos de fuerza, con gemas o con llaves de buffie.</li>
</ul>
<p><b>Qué mejorar primero:</b> el gadget y la estelar que se usan en el meta suelen cambiar más la partida que un nivel extra. En la ficha de cada brawler ves qué hace cada habilidad, qué añade su buffie y cuáles tienes.</p>`
      },
      {
        id: "glosario", icon: ICONS.glosario, title: "Glosario rápido",
        body: `
<ul>
<li><b>Meta:</b> los brawlers y estrategias que mejor funcionan ahora mismo.</li>
<li><b>Counter:</b> brawler que gana con facilidad a otro concreto.</li>
<li><b>Tanque, asesino, francotirador, lanzador, apoyo, controlador:</b> las clases de brawler según su papel.</li>
<li><b>Peel:</b> proteger a un compañero apartando o frenando al enemigo que va a por él.</li>
<li><b>Ciclar el súper:</b> cargar y usar el súper una y otra vez, por ejemplo atacando a objetivos fáciles.</li>
<li><b>Control de arbustos:</b> revisar los arbustos para que no haya nadie escondido.</li>
<li><b>Racha:</b> victorias seguidas con un brawler; da copas extra.</li>
<li><b>Elo:</b> puntos de la clasificatoria (no son copas).</li>
<li><b>Prestigio:</b> nivel que gana un brawler cada 1000 copas.</li>
</ul>`
      },
      {
        id: "nuevos", icon: ICONS.nuevos, title: "Primeros pasos para jugadores nuevos",
        body: `
<ul>
<li><b>Céntrate en pocos brawlers.</b> Repartir recursos entre todos te deja con muchos brawlers flojos. Elige 3 o 4 que te gusten y súbelos primero.</li>
<li><b>Prioriza mejoras que cambian la partida.</b> Gadgets, habilidades estelares e hipercargas aportan más que unos pocos puntos de vida; revisa en el juego a qué nivel se desbloquean.</li>
<li><b>Haz las misiones diarias.</b> Son la fuente más constante de recompensas. Apúntalas en <b>Hoy → Tareas del día</b>.</li>
<li><b>Aprende un brawler de cada tipo:</b> uno de largo alcance, uno de cerca y uno de apoyo. Así tendrás respuesta para casi cualquier mapa.</li>
<li><b>Juega con amigos o con tu club.</b> Hablar y coordinarse gana más partidas que jugar con desconocidos.</li>
</ul>`
      },
      {
        id: "app", icon: ICONS.app, title: "Cómo sacarle partido a Copa a Copa",
        body: `
<ul>
<li><b>Hoy:</b> victorias del día, eventos que aún no has jugado y tu lista de tareas (se reinicia a la hora que elijas en Ajustes).</li>
<li><b>Metas:</b> pon una meta con «Meta para todos» o en cada brawler, añádelos a la cola y sigue la «Meta actual».</li>
<li><b>Análisis:</b> descubre tu mejor modo, tu mejor franja horaria y los brawlers con los que pierdes copas.</li>
<li><b>Club y Pros:</b> pulsa el nombre de cualquier jugador para ver sus datos; con ★ sigues a un pro y te comparas con él.</li>
<li><b><svg class="ilupa" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#141b3a"/><circle cx="10.5" cy="10.5" r="5" fill="none" stroke="#ffc21a" stroke-width="2.4"/><path d="M14.3 14.3 18.5 18.5" stroke="#ff3d7f" stroke-width="2.6" stroke-linecap="round"/></svg> Lupa:</b> escribe cualquier tag para ver a ese jugador. «Usar como mi perfil» lo deja como tuyo en este dispositivo.</li>
<li><b>Instálala:</b> en Android, menú ⋮ → «Instalar app»; en iPhone, Compartir → «Añadir a pantalla de inicio».</li>
</ul>`
      }
    ],
    en: [
      {
        id: "prestigio", icon: ICONS.prestigio, title: "Trophies and prestige: how they work",
        body: `
<p>Every brawler has its own trophies. Since February 2026 there are no more season resets: <b>prestige</b> replaced them.</p>
<ul>
<li><b>Prestige 1</b> when a brawler reaches <b>1000 trophies</b>, then one more level every 1000 (2000 = Prestige 2, 3000 = Prestige 3…). There's no cap.</li>
<li>A prestige level <b>is never lost</b>, even if you drop trophies afterwards.</li>
<li>Each brawler's in-between milestones (like 500 and 750) still give rewards, so it's worth passing them with everyone.</li>
</ul>
<p><b>Strategy:</b> instead of pushing one brawler very high, get several close to 1000 and finish them one by one. In <b>Goals</b>, “Goal for everyone” set to 1000 shows how many games each one needs.</p>`
      },
      {
        id: "supervivencia", icon: ICONS.supervivencia, title: "Pushing trophies in Showdown",
        body: `
<ul>
<li><b>Start on the edges.</b> Boxes at the sides are usually less contested. Grab power cubes without early fights.</li>
<li><b>Don't be third to arrive… unless it's to finish.</b> When two players fight, wait for one to get low and step in to close it out.</li>
<li><b>Watch the gas.</b> Move toward the middle before the gas forces you; arriving late leaves you with no bushes and no escape.</li>
<li><b>Keep an escape.</b> If your brawler has a movement gadget or super, don't spend it attacking while low on health.</li>
<li><b>It's not only 1st place that earns trophies</b> in Solo: the top places pay too, and the bottom ones cost you. When low, surviving a few seconds longer can be worth more than risking everything for the win. <b>Analysis → Showdown placements</b> shows how you do.</li>
<li><b>Pick brawlers that work for you.</b> <b>Analysis → By brawler</b> shows which ones actually win you trophies and which lose them.</li>
</ul>`
      },
      {
        id: "modos", icon: ICONS.modos, title: "Quick tips by mode",
        body: `
<ul>
<li><b>Gem Grab:</b> the gem carrier shouldn't lead. When your team is ahead, fall back together and protect the countdown.</li>
<li><b>Brawl Ball:</b> pass before you get knocked out. Breaking walls near the enemy goal opens easy shots; be careful about opening your own.</li>
<li><b>Heist:</b> switch between attacking the safe and defending. High structure-damage brawlers decide games.</li>
<li><b>Knockout:</b> every life matters. Stay with your team, don't push alone, and strike when an enemy is down.</li>
<li><b>Hot Zone:</b> kills aren't enough; you need to stand in the zone. Control the nearby bushes.</li>
<li><b>Bounty:</b> don't feed stars. When ahead, play at range and protect whoever carries the most stars.</li>
</ul>
<p>Check <b>Meta</b> to see what the top players pick in each mode and on today's maps.</p>`
      },
      {
        id: "ligas", icon: ICONS.ligas, title: "Ranked: leagues and how to climb",
        body: `
<p><b>Ranked</b> is the competitive mode: 3v3 matches with a <b>pick and ban phase</b>, fixed seasonal maps and ranked points (<b>Elo</b>) instead of trophies. Seasons last one month.</p>
<table class="gtab"><thead><tr><th>League</th><th>Steps</th><th>Approx. Elo to enter</th></tr></thead><tbody>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Bronze.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Bronze</td><td>I · II · III</td><td>0 · 250 · 500</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Silver.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Silver</td><td>I · II · III</td><td>750 · 1,000 · 1,250</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Gold.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Gold</td><td>I · II · III</td><td>1,500 · 1,750 · 2,000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Diamond.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Diamond</td><td>I · II · III</td><td>2,500 · 3,000 · 3,500</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Mythic.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Mythic</td><td>I · II · III</td><td>4,000 · 4,500 · 5,000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Legendary.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Legendary</td><td>I · II · III</td><td>5,500 · 6,250 · 7,000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Masters.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Masters</td><td>I · II · III</td><td>9,000 · 10,000 · 11,000</td></tr>
<tr><td><img src="https://cdn.brawlify.com/ranked/regular/Pro.png" alt="" width="28" height="28" loading="lazy" style="vertical-align:middle"> Pro</td><td>single</td><td>≈ 11,250</td></tr>
</tbody></table>
<p class="muted small">Supercell doesn't publish an official Elo table: these are the figures several community guides report and may differ slightly.</p>
<ul>
<li><b>8 leagues, 22 steps.</b> The higher you go, the more Elo each step needs (250 up to Gold, 500 in Diamond and Mythic, 750 in Legendary and 1,000 in Masters).</li>
<li><b>Requirements (since the November 2026 update):</b> every brawler you use in Ranked must be <b>Power 11</b>, and from Diamond you need <b>12 brawlers at Power 11</b>. Ranked also unlocks later than before.</li>
<li><b>Monthly reset:</b> from Diamond up you drop <b>2 steps</b> at the start of the season (it used to be 6); Gold and Silver go back to Silver I, Bronze to Bronze I.</li>
<li><b>How to climb:</b> play with friends or your club, prepare 2 or 3 brawlers per seasonal mode, learn what usually gets banned and pick based on what the enemy already took.</li>
</ul>
<p>Your current league and your best ever show in <b>Profile</b> with their icon.</p>`
      },
      {
        id: "mejoras", icon: ICONS.mejoras, title: "Upgrades: gadgets, Star Powers, Hypercharges, gears and buffies",
        body: `
<ul>
<li><b>Power levels (1–11):</b> each level adds 10% of the base health and damage, so at Power 11 a brawler has double its Power 1 values. Each brawler page shows its numbers at Power 1 and 11.</li>
<li><b>Gadgets</b> (from Power 7): active ability with limited uses or a cooldown. You equip one.</li>
<li><b>Star Powers</b> (from Power 9): passive effect. You equip one.</li>
<li><b>Hypercharge</b> (from Power 11): charges as you attack; when activated your Super gets much stronger for a few seconds and you gain speed, damage and shield.</li>
<li><b>Gears:</b> small boosts such as speed in bushes or faster healing. Up to two.</li>
<li><b>Buffies</b> (since December 2025): upgrade a specific brawler's gadget, Star Power or Hypercharge. Gadget and Star buffies add an effect or strengthen the existing one; the Hyper buffie makes the Hypercharge last 2 seconds longer and also boosts the main attack. You get them from the claw machine with coins and power points, with gems or with Buffie keys.</li>
</ul>
<p><b>What to upgrade first:</b> the meta gadget and Star Power usually change games more than an extra level. Each brawler page shows what every ability does, what its buffie adds and which ones you own.</p>`
      },
      {
        id: "glosario", icon: ICONS.glosario, title: "Quick glossary",
        body: `
<ul>
<li><b>Meta:</b> the brawlers and strategies that work best right now.</li>
<li><b>Counter:</b> a brawler that easily beats a specific other one.</li>
<li><b>Tank, assassin, marksman, artillery, support, controller:</b> brawler classes by role.</li>
<li><b>Peel:</b> protecting a teammate by pushing back or slowing the enemy chasing them.</li>
<li><b>Cycling your Super:</b> charging and using your Super again and again, e.g. by hitting easy targets.</li>
<li><b>Bush control:</b> checking bushes so nobody hides in them.</li>
<li><b>Streak:</b> consecutive wins with a brawler; gives extra trophies.</li>
<li><b>Elo:</b> Ranked points (not trophies).</li>
<li><b>Prestige:</b> level a brawler gains every 1,000 trophies.</li>
</ul>`
      },
      {
        id: "nuevos", icon: ICONS.nuevos, title: "First steps for new players",
        body: `
<ul>
<li><b>Focus on a few brawlers.</b> Spreading resources across everyone leaves you with many weak brawlers. Pick 3 or 4 you enjoy and level them first.</li>
<li><b>Prioritise game-changing upgrades.</b> Gadgets, Star Powers and Hypercharges matter more than a bit of extra health; check in game which level unlocks each one.</li>
<li><b>Do your daily quests.</b> They're the steadiest source of rewards. Track them in <b>Today → Daily tasks</b>.</li>
<li><b>Learn one brawler of each type:</b> long range, close range and support. That covers almost any map.</li>
<li><b>Play with friends or your club.</b> Talking and coordinating wins more games than random teammates.</li>
</ul>`
      },
      {
        id: "app", icon: ICONS.app, title: "Getting the most out of Cup by Cup",
        body: `
<ul>
<li><b>Today:</b> wins of the day, events you haven't played yet and your task list (it resets at the time you choose in Settings).</li>
<li><b>Goals:</b> set goals with “Goal for everyone” or per brawler, queue them and follow the “Current goal”.</li>
<li><b>Analysis:</b> find your best mode, best time of day and the brawlers that lose you trophies.</li>
<li><b>Club and Pros:</b> tap any player's name to see their stats; tap ★ to follow a pro and compare with them.</li>
<li><b><svg class="ilupa" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#141b3a"/><circle cx="10.5" cy="10.5" r="5" fill="none" stroke="#ffc21a" stroke-width="2.4"/><path d="M14.3 14.3 18.5 18.5" stroke="#ff3d7f" stroke-width="2.6" stroke-linecap="round"/></svg> Search:</b> type any tag to view that player. “Use as my profile” keeps it as yours on this device.</li>
<li><b>Install it:</b> on Android, menu ⋮ → “Install app”; on iPhone, Share → “Add to Home Screen”.</li>
</ul>`
      }
    ]
  }
};

// Último parche de equilibrio (curado a mano). Fuentes públicas de notas del parche.
window.CONTENT.streams = [
  { ch: "brawlstars", name: "Brawl Stars (oficial)", lang: "en" },
  { ch: "trebor", name: "Trebor (Team Heretics)", lang: "es" },
  { ch: "naruxforall", name: "NaruxForAll", lang: "es" }
];

window.CONTENT.patch = {
  date: "2026-11-11",
  name: { es: "Parche de equilibrio · 11 nov 2026", en: "Balance patch · Nov 11, 2026" },
  note: { es: "Resumen propio de las notas publicadas. Los números pueden cambiar con parches rápidos.", en: "Own summary of the published notes. Numbers may change with hotfixes." },
  changes: [
    { br: "VINCE", k: "nerf", es: "Hipercarga: invocaciones 6 → 4 y las mascotas pierden vida un 30 % más rápido.", en: "Hypercharge: spawns 6 → 4 and pets decay 30% faster." },
    { br: "CHESTER", k: "nerf", es: "Sorpresa del Bromista: vida 2250 → 1800; la hipercarga carga el súper un 35 % menos.", en: "Prankster's Surprise health 2250 → 1800; hypercharge super charge −35%." },
    { br: "LOU", k: "nerf", es: "Avalancha: congelación 50 % → 40 %.", en: "Avalanche freeze 50% → 40%." },
    { br: "GALE", k: "nerf", es: "Muro de Viento del Norte: recarga 22 → 26 s y redirección 30 % → 20 %.", en: "North Wind Wall cooldown 22 → 26 s, redirection 30% → 20%." },
    { br: "MR. P", k: "nerf", es: "Refuerzos del Portero: recarga 22 → 26 s y ahora gasta munición.", en: "Porter Reinforcements cooldown 22 → 26 s and now uses ammo." },
    { br: "WENDY", k: "mix", es: "Ataque principal 1000 → 800, pero el escudo sube del 30 % al 38 %.", en: "Main attack 1000 → 800, shield 30% → 38%." },
    { br: "AMBER", k: "nerf", es: "Daño 2100 → 1800 y carga menos súper.", en: "Damage 2100 → 1800 and less Super charge." },
    { br: "MANDY", k: "nerf", es: "Migas de Galleta: devolución del buffie 50 % → 30 %; Caramelizar rediseñado.", en: "Cookie Crumbs buffie refund 50% → 30%; Caramelize reworked." }
  ],
  older: { es: "Parche anterior", en: "Previous patch" },
  olderChanges: [
    { br: "DRACO", k: "buff", es: "Súper 1120 → 1620 de daño.", en: "Super 1120 → 1620 damage." },
    { br: "HANK", k: "buff", es: "Vida 5500 → 6000.", en: "Health 5500 → 6000." },
    { br: "SHELLY", k: "buff", es: "Ataque 300 → 340 y súper 320 → 360 por perdigón.", en: "Main 300 → 340, Super 320 → 360 per pellet." },
    { br: "CHUCK", k: "buff", es: "Recarga 2000 → 1800 ms.", en: "Reload 2000 → 1800 ms." },
    { br: "SHADE", k: "nerf", es: "Vida 3700 → 3400 y súper 6 → 4 s.", en: "Health 3700 → 3400, Super 6 → 4 s." },
    { br: "GUS", k: "nerf", es: "Máximo de espíritus 10 → 3.", en: "Max spirits 10 → 3." }
  ]
};
