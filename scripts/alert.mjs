// Aviso automático: si una fuente importante lleva más de 6 horas fallando, abre una "issue" en GitHub
// (GitHub te avisa por correo y en la app). Cuando vuelve a funcionar, la cierra sola.
import { readFile } from "node:fs/promises";
const repo = process.env.GITHUB_REPOSITORY, token = process.env.GH_TOKEN;
const H = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "copa-a-copa" };
const NAMES = { api: "API oficial de Brawl Stars (clave o proxy de RoyaleAPI)", pros: "Rankings y partidas de pros", crawl: "Rastreo de partidas", wiki: "Brawl Stars Wiki", brawlapi: "BrawlAPI", patch: "Parche automático", follow: "Guardar historial de visitantes (worker de Cloudflare, KV FOLLOW)" };
const st = JSON.parse(await readFile("site/data/status.json", "utf8").catch(() => "{}"));
const bad = Object.entries(st).filter(([k, v]) => NAMES[k] && v.err && (!v.ok || new Date(v.errAt) > new Date(v.ok)) && Date.now() - new Date(v.ok || 0) > 6 * 3600e3);
const open = await (await fetch(`https://api.github.com/repos/${repo}/issues?state=open&labels=alerta`, { headers: H })).json();
const cur = Array.isArray(open) ? open[0] : null;
if (bad.length && !cur) {
  const body = "La actualización automática detecta fuentes que llevan más de 6 horas fallando:\n\n" + bad.map(([k, v]) => `- **${NAMES[k]}**: ${v.err} (último bien: ${v.ok || "nunca"})`).join("\n") + "\n\nQué mirar primero: el apartado **Mantenimiento** de docs/desarrollo.md. Esta issue se cerrará sola cuando todo vuelva a funcionar.";
  await fetch(`https://api.github.com/repos/${repo}/issues`, { method: "POST", headers: H, body: JSON.stringify({ title: "⚠️ Copa a Copa: una fuente de datos está fallando", body, labels: ["alerta"] }) });
  console.log("issue abierta");
} else if (!bad.length && cur) {
  await fetch(`https://api.github.com/repos/${repo}/issues/${cur.number}/comments`, { method: "POST", headers: H, body: JSON.stringify({ body: "✅ Todo vuelve a funcionar." }) });
  await fetch(`https://api.github.com/repos/${repo}/issues/${cur.number}`, { method: "PATCH", headers: H, body: JSON.stringify({ state: "closed" }) });
  console.log("issue cerrada");
} else console.log(bad.length ? "alerta ya abierta" : "todo bien");
