# Copa a Copa · guía técnica

Instalación de una copia propia, servidor de Cloudflare y mantenimiento. Para la descripción de la app, mira el [README](../README.md).

Funciona **solo con GitHub y gratis**:

- **GitHub Pages** sirve la web.
- **GitHub Actions** descarga tus datos de la API oficial cada ~20 minutos, los guarda en `site/data/` y vuelve a publicar la web.
- Tu clave de la API se guarda como **secreto** del repositorio: nunca llega al navegador.
- Como la API exige una IP fija y GitHub no la tiene, las peticiones pasan por el proxy público de RoyaleAPI (`bsproxy.royaleapi.dev`).

---

## Guía de instalación (unos 15 minutos)

### Paso 1 · Crear tu clave de la API de Brawl Stars

1. Entra en **https://developer.brawlstars.com** y pulsa **Log In** (o **Register** si es la primera vez). Esta cuenta de desarrollador es independiente de tu cuenta del juego.
2. Arriba a la derecha, abre tu nombre → **My Account**.
3. Pulsa **Create New Key** y rellena:
   - **Key Name:** `copa-a-copa`
   - **Description:** `Web personal de metas`
   - **Allowed IP Addresses:** `45.79.218.79` ← la IP del proxy de RoyaleAPI. Escríbela exactamente así.
4. Pulsa **Create Key**, entra en la clave recién creada y **copia el token** (un texto muy largo que empieza por `eyJ…`). Guárdalo un momento: lo usarás en el paso 4.

> Tu **tag** lo ves en el juego tocando tu perfil: es el código que empieza por `#`, por ejemplo `#2PP8Y9QJ`.

### Paso 2 · Crear el repositorio y subir los archivos

1. En GitHub: **+** (arriba a la derecha) → **New repository**.
2. **Repository name:** `copa-a-copa`. Evita poner «brawl» o «supercell» en el nombre, porque la política de fans de Supercell no permite usar sus marcas en dominios.
3. Márcalo como **Public**. Es necesario para que Pages y Actions sean gratis sin límites. Los datos del juego ya son públicos de todas formas.
4. Pulsa **Create repository**.
5. En la página del repositorio vacío, pulsa **uploading an existing file**.
6. Descomprime el zip y **arrastra todo el contenido de la carpeta** `copa-a-copa` (no la carpeta en sí) a la ventana de GitHub:
   - Comprueba que se sube la carpeta oculta **`.github`**. En Mac, pulsa `Cmd + Shift + .` en el Finder para ver las carpetas ocultas. En Windows: Explorador → Vista → «Elementos ocultos».
   - Si prefieres la terminal:
     ```bash
     cd copa-a-copa
     git init && git add . && git commit -m "Primera versión"
     git branch -M main
     git remote add origin https://github.com/TU_USUARIO/copa-a-copa.git
     git push -u origin main
     ```
7. Pulsa **Commit changes**.

### Paso 3 · Poner tu tag

1. En el repositorio, abre **`config.json`** y pulsa el lápiz ✏️ (Edit).
2. Cambia `#TUTAG` por tu tag. Puedes añadir los de tus amigos para cambiar de jugador en la web:
   ```json
   {
     "tags": ["#2PP8Y9QJ", "#AMIGO1", "#AMIGO2"],
     "timezone": "Europe/Madrid",
     "battleDays": 21,
     "historyDays": 400
   }
   ```
   - Los tags extra (amigos o pros) aparecen en el selector de jugador y en **Análisis → Comparativa**.
   - `resetHour`: hora (en tu zona) a la que se reinician las misiones diarias. En España, `9`.
   - `country`: código de tu país para el ranking nacional de la pestaña Pros (`ES`, `MX`, `AR`…).
   - `topPros`: cuántos jugadores del top mundial se siguen automáticamente para «Lo que juegan los pros» (15 por defecto).
   - `pros`: tags extra de pros que quieras seguir siempre, aunque no estén en el top.
   - `timezone`: tu zona horaria, la que decide qué día es «hoy» en el historial.
   - `battleDays`: cuántos días de partidas se guardan.
   - `historyDays`: cuántos días de historial de copas se guardan.
3. Pulsa **Commit changes**.

### Paso 4 · Guardar la clave como secreto

1. En el repositorio: **Settings** → menú izquierdo **Secrets and variables** → **Actions**.
2. Pulsa **New repository secret**.
3. **Name:** `BS_API_KEY` (exactamente así).
4. **Secret:** pega el token del paso 1.
5. Pulsa **Add secret**.

### Paso 5 · Activar GitHub Pages

1. **Settings** → **Pages**.
2. En **Build and deployment → Source**, elige **GitHub Actions**. No elijas «Deploy from a branch».

### Paso 6 · Primera actualización

1. Pestaña **Actions**. Si GitHub pregunta, pulsa **I understand my workflows, go ahead and enable them**.
2. A la izquierda elige **Actualizar datos y publicar** → botón **Run workflow** → **Run workflow**.
3. Espera a que salga el ✅ verde (1–2 minutos).
4. Tu web estará en **`https://TU_USUARIO.github.io/copa-a-copa/`**. El enlace también aparece en **Settings → Pages**.

A partir de aquí se actualiza sola cada ~20 minutos.

### Paso 7 · Instalarla como app

- **Android (Chrome):** abre la web → menú ⋮ → **Instalar app** (o «Añadir a pantalla de inicio»).
- **iPhone (Safari):** abre la web → botón **Compartir** → **Añadir a pantalla de inicio**.
- **Ordenador (Chrome/Edge):** icono de instalar en la barra de direcciones.

### Paso 8 · Ajustes dentro de la web

- **Ajustes → Hora a la que empieza tu día de juego:** pon la hora a la que se reinician las misiones diarias en tu zona. Las victorias de hoy, los eventos sin jugar y la lista de tareas usan esa hora.
- **Copas por partida en supervivencia:** déjalo vacío para usar la media real de tus partidas.
- **↻ Actualizar** (arriba a la derecha): carga lo último que ha descargado GitHub, que trae datos nuevos cada ~20 min.
- **ES / EN** (arriba a la derecha): cambia el idioma de toda la app; se recuerda en cada dispositivo.
- Las metas, la cola y la lista de tareas se guardan **en cada dispositivo**. Para pasarlas a otro móvil usa **Ajustes → Copia de seguridad** (Copiar en uno, pegar e Importar en el otro).

---

## Qué hace cada pestaña

| Pestaña | Qué muestra |
|---|---|
| **Hoy** | Victorias, copas y partidas del día · tareas del día (las marcas tú) · eventos activos marcados «Jugado hoy» / «Sin jugar» · últimas partidas |
| **Metas** | Meta actual con partidas de supervivencia que faltan · cola de metas · brawlers más cerca de su hito · meta para todos (p. ej. todos a 750 para la skin) |
| **Análisis** | % de victorias por modo, brawler y franja horaria · puestos en supervivencia · copas ganadas o perdidas por día · consejos automáticos para mejorar · comparativa con otro jugador de tu `config.json` (amigo o pro) |
| **Brawlers** | Todos tus brawlers con copas, siguiente hito (500 emotes, 750 skin, 1000 Prestigio 1 y +1 prestigio cada 1000), poder, récord y cuánto has subido hoy. Filtros y meta propia por brawler |
| **Club** | Tu club con todos sus miembros, cargos, copas y cuánto ha subido cada uno hoy y esta semana |
| **Colección** | Brawlers desbloqueados, nivel 11, skins de 750, prestigios, gadgets, habilidades estelares, hipercargas y equipamientos · lo que le falta a cada brawler · contadores manuales de skins, pines, iconos, sprays y títulos |
| **Pros** | Ranking mundial y de tu país (top 200) con buscador por nombre · seguir pros con ★ y compararte con ellos en Análisis · lo que juegan los mejores (brawlers más elegidos y su % de victorias, por modo) |
| **Historial** | Gráfica de copas totales por día, cambios diarios y los brawlers que más has subido en la semana |
| **Ajustes** | Hora de reinicio, media de copas, copia de seguridad |

**Qué no puede saber la web:** la API oficial no da misiones, Brawl Pass, recompensas sin reclamar ni monedas. Por eso existe la lista de tareas manual.

---

## Problemas frecuentes

| Lo que ves | Qué pasa y cómo arreglarlo |
|---|---|
| Aviso «Falta la clave de la API» | El secreto no se llama exactamente `BS_API_KEY`, o no lo has creado (paso 4). |
| Aviso con `HTTP 403 accessDenied.invalidIp` | La clave no tiene la IP `45.79.218.79`. Crea otra clave con esa IP y actualiza el secreto. |
| Aviso con `HTTP 403 accessDenied` (sin invalidIp) | El token está mal copiado. Vuelve a copiarlo entero en el secreto. |
| Aviso con `HTTP 404 notFound` | El tag de `config.json` está mal escrito. |
| La web sale en blanco o con 404 | Revisa que Pages use **GitHub Actions** (paso 5) y que la acción haya terminado en verde. |
| Los datos tardan más de 20 min | Es normal: GitHub retrasa a veces las tareas programadas, sobre todo en horas punta. |
| La acción programada dejó de ejecutarse | GitHub pausa las tareas programadas de repositorios públicos sin actividad durante 60 días. Los commits automáticos suelen contar como actividad, pero si ves el aviso, entra en Actions y pulsa **Enable workflow**. |
| Un cambio no se ve en el móvil | Cierra y vuelve a abrir la app: la web guarda una copia para funcionar sin conexión. |

---

## Servidor en directo (opcional, gratis): ver a cualquier jugador

GitHub Pages solo sirve archivos, así que por sí sola la web solo muestra a los jugadores de `config.json`. Con este pequeño servidor gratuito de Cloudflare, la web puede además:

- Abrir el perfil de **cualquier miembro de tu club** o **cualquier jugador del ranking** al pulsar su nombre.
- Dejar que **cualquiera escriba su tag** (lupa 🔍 de arriba o cuadro de bienvenida) y vea sus datos. Sus metas, historial y partidas se guardan en su propio dispositivo.
- Que el botón **↻ Actualizar** traiga tus datos **al momento**, sin esperar los 20 minutos.
- Compartir enlaces del tipo `https://TU_USUARIO.github.io/copa-a-copa/?tag=%232VQRL22VL8`.

### Pasos (unos 5 minutos)

1. Crea una cuenta gratis en **https://dash.cloudflare.com/sign-up** y verifica tu correo.
2. En el panel: menú izquierdo **Compute (Workers)** → **Workers & Pages** → **Create** → **Create Worker** (plantilla «Hello World»).
3. Nombre: `copa-a-copa-api` → **Deploy**.
4. Pulsa **Edit code**, borra todo el código y pega el contenido de [`worker/worker.js`](../worker/worker.js). Pulsa **Deploy**.
5. Vuelve al worker → **Settings** → **Variables and Secrets** → **Add** → tipo **Secret**, nombre `BS_API_KEY`, valor: el mismo token de la API que pusiste en GitHub → **Deploy**.
6. Copia la dirección del worker (algo como `https://copa-a-copa-api.TU-NOMBRE.workers.dev`) y pégala en `config.json`:
   ```json
   "api": "https://copa-a-copa-api.TU-NOMBRE.workers.dev"
   ```
7. Guarda (commit). En 1–2 minutos la web dirá **● En directo** arriba a la derecha.

Comprobación rápida: abre `https://copa-a-copa-api.TU-NOMBRE.workers.dev/players/2VQRL22VL8` en el navegador; debe salir un texto JSON con tu perfil.

**Límites:** el plan gratuito de Cloudflare permite 100.000 peticiones al día, y el servidor guarda cada respuesta 1 minuto para ahorrar. Si usas otro dominio para la web, añádelo a `ALLOWED` al principio de `worker/worker.js`.

## Mantenimiento (para que no dependa de una sola persona)

La web se mantiene casi sola. Esto es lo que conviene saber si un día algo falla:

**Avisos automáticos.** Si una fuente lleva más de 6 horas fallando, la propia actualización abre una *issue* con la etiqueta `alerta` en este repositorio (GitHub te avisa por correo y en la app) y la cierra sola cuando se arregla. El estado de cada fuente también se ve en la web: **Ajustes → Estado de las fuentes de datos**.

**Qué falla y cómo se arregla:**

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Alerta de «API oficial» | La clave de Supercell ya no vale (se borró o cambió la IP del proxy) | Crea una clave nueva en developer.brawlstars.com con la IP `45.79.218.79` y pégala en *Settings → Secrets → Actions → BS_API_KEY* |
| La web no muestra a otros jugadores en directo | El servidor de Cloudflare no tiene la clave o la cuenta cambió | En Cloudflare → Workers → tu worker → *Settings → Variables*, vuelve a poner `BS_API_KEY` |
| Alerta de «Brawl Stars Wiki» o «BrawlAPI» | Cambió el formato de esas webs | No es urgente: la web sigue con los últimos datos guardados. Hay que adaptar `scripts/update.mjs` |
| El rastreo baja mucho | La API está limitando peticiones | Se ajusta solo (baja a la mitad); si persiste, baja `crawlMax` en `config.json` |
| Un jugador pide no ser rastreado | Privacidad | Añade su tag a `crawlExclude` en `config.json` |
| Alerta «La API ha cambiado de formato» | Supercell cambió los datos que devuelve | La web sigue con lo último guardado. Hay que adaptar `slimPlayer`/`slimBattle` en `scripts/update.mjs` |
| Alerta de «Guardar historial» | Falta el espacio KV en el worker o la clave no coincide | Revisa el apartado *Guardar historial* de abajo |

**La actualización no se pausa sola:** GitHub pausa los workflows programados tras 60 días sin actividad. El propio workflow se reactiva una vez por semana para que eso no pase.

**Guardar historial (opcional, recomendado).** El juego solo da las 25 últimas partidas de cada jugador. Con esto, cualquier visitante puede pulsar «Guardar tu historial» y la actualización automática le guarda las partidas cada 20 minutos. Se activa una vez en Cloudflare:

1. **Crear el espacio:** menú izquierdo **Storage & databases → Workers KV** → **Create instance** → nombre `copa-a-copa-follow` → **Create**.
2. **Vincularlo al worker:** **Workers & Pages** → tu worker → pestaña **Bindings** → **Add binding** → **KV namespace** → **Add binding** → *Variable name* `FOLLOW`, elige `copa-a-copa-follow` en el desplegable → **Add binding**.
3. **Código nuevo:** en el worker, **Edit code** → borra todo y pega `worker/worker.js` → **Deploy** (si el botón tiene flecha y solo te deja *Save*, guarda y luego en **Deployments → Deploy version → Deploy**).
4. **Comprobar:** abre `https://TU-WORKER.workers.dev/features` en el navegador; debe decir `{"follow":true,"days":30}`.

No hace falta ninguna clave nueva: la lista solo se entrega a quien firme con la misma `BS_API_KEY` que ya tienen GitHub y Cloudflare. Mientras no esté hecho, el botón simplemente no aparece. Límites: hasta `followMax` jugadores (500 por defecto en `config.json`) y 1.000 partidas por jugador; quien se da de baja o pasa 30 días sin entrar se borra solo.

**Para que otra persona pueda ayudarte:** en *Settings → Collaborators* del repositorio puedes invitar a alguien de confianza. Podrá arreglar código y lanzar actualizaciones, pero **no verá tus secretos** (la clave de la API). Si un día lo deja otra persona, solo tiene que crear su propia clave y guardarla como secreto (Paso 1 y Paso 4).

**Copia de seguridad:** todo el código está en la rama `main` y todos los datos en la rama `data`. Con «Use this template» o un *fork* cualquiera puede levantar su propia copia siguiendo esta guía.

**Contenido que ya no hay que actualizar a mano:** el último parche se lee solo de la Brawl Stars Wiki, y las tier lists, counters y estadísticas se calculan con los datos que recoge la web. Lo único escrito a mano son las guías (`site/content.js`).

## Coste

0 €. Repositorio público + GitHub Pages + GitHub Actions es gratis. El proxy de RoyaleAPI también es gratuito, pero es un servicio de terceros: si algún día dejara de funcionar, la alternativa es un servidor pequeño con IP fija .

## Estructura

```
config.json                     tus tags y opciones
scripts/update.mjs              descarga los datos (sin dependencias, Node 20)
.github/workflows/update.yml    se ejecuta cada 20 min y publica la web
site/                           la web (HTML, CSS, JS, PWA)
site/data/                      datos generados automáticamente (no lo edites)
```
