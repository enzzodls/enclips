// Instalador y arranque de EnClips. Lo llama Claude solo al abrirse (hook) y /enclips:abrir (--abrir).
// El motor NO viene en este plugin: se baja de EnClips solo despues de entrar con el mail (cuenta valida).
//   1) Si el motor de esta version ya corre: nada.
//   2) Si esta instalado: lo prende.
//   3) Si falta y hay sesion guardada: lo baja, lo instala y lo prende.
//   4) Si falta y no hay sesion: prende el "instalador" en 127.0.0.1:47821; la web de EnClips muestra
//      "Entra con tu mail", y con el codigo el instalador baja e instala el motor.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), http = require("http"), https = require("https"), crypto = require("crypto");
const PUERTO = 47821, WEB = "https://enclips-web.vercel.app", SERVIDOR = "https://edicion.enzodelossantos.com/api";
const ARGS = process.argv.slice(2), ABRIR = ARGS.includes("--abrir"), SERVIR = ARGS.includes("--servir");
const RAIZ = process.env.CLAUDE_PLUGIN_ROOT || path.join(__dirname, "..");
const DATOS = process.env.ENCLIPS_PLUGIN_DATA || process.env.CLAUDE_PLUGIN_DATA || path.join(os.homedir(), ".enclips");
const APP = path.join(DATOS, "app"), MOTOR = path.join(DATOS, "motor"), LOG = path.join(DATOS, "motor.log");
const CUENTA = path.join(process.env.EDITOR_MP_DATA || path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "EnClips"), "cuenta.json"); // la misma de la app
const WIN = process.platform === "win32", MAC = process.platform === "darwin";
fs.mkdirSync(DATOS, { recursive: true });
// 0.13.1 (dueno, 2026-12-10): la actualizacion es SIEMPRE automatica para todos. VER = la mas nueva entre el plugin y la publicada en GitHub.
const PJ = path.join(RAIZ, ".claude-plugin", "plugin.json"), PLUGIN_VER = (() => { try { return JSON.parse(fs.readFileSync(PJ, "utf8")).version; } catch { return ""; } })();
let VER = PLUGIN_VER || (() => { try { return fs.readFileSync(path.join(DATOS, "version"), "utf8").trim(); } catch { return "0.0.0"; } })();
const mayor = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const ultimaPublicada = () => new Promise((ok) => { const r = https.get("https://raw.githubusercontent.com/enzzodls/enclips/main/enclips/.claude-plugin/plugin.json?t=" + Date.now(), { timeout: 5000, headers: { "Cache-Control": "no-cache" } }, (s) => { let b = ""; s.on("data", (d) => (b += d)); s.on("end", () => { try { ok(JSON.parse(b).version); } catch { ok(null); } }); }); r.on("error", () => ok(null)); r.on("timeout", () => { r.destroy(); ok(null); }); });
function actualizarPlugin() { // en segundo plano: que el plugin tambien quede en la version nueva (si no se puede, el motor igual se actualiza)
  try { const c = "claude plugin marketplace update enclips && claude plugin update enclips@enclips";
    if (WIN) { // invisible (dueno 2026-12-10): en Windows una consola detached se ve; wscript la corre con la ventana oculta (0)
      const vbs = path.join(DATOS, "actualizar.vbs"); fs.writeFileSync(vbs, `CreateObject("WScript.Shell").Run "cmd /c ${c}", 0, False\r\n`);
      cp.spawn("wscript.exe", [vbs], { detached: true, stdio: "ignore", windowsHide: true }).unref();
    } else cp.spawn("sh", ["-c", c + " >/dev/null 2>&1"], { detached: true, stdio: "ignore" }).unref(); } catch {}
}
// copia estable del arranque: la usa el inicio automatico de la compu (la carpeta del plugin cambia con cada version)
try { if (path.resolve(__filename) !== path.resolve(path.join(DATOS, "prender.js"))) fs.copyFileSync(__filename, path.join(DATOS, "prender.js")); } catch {}
const anotar = (m) => { try { fs.appendFileSync(LOG, new Date().toISOString() + " " + m + "\n"); } catch {} };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const leerJson = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };

const salud = () => new Promise((ok) => {
  const r = http.get({ host: "127.0.0.1", port: PUERTO, path: "/salud", timeout: 1500 }, (s) => { let b = ""; s.on("data", (d) => (b += d)); s.on("end", () => { try { ok(JSON.parse(b)); } catch { ok(null); } }); });
  r.on("error", () => ok(null)); r.on("timeout", () => { r.destroy(); ok(null); });
});
const apagar = () => new Promise((ok) => { const r = http.request({ host: "127.0.0.1", port: PUERTO, path: "/ipc/__apagar", method: "POST", timeout: 1500 }, () => ok()); r.on("error", ok); r.end(); });
const abrirWeb = () => { if (!ABRIR) return; if (WIN) cp.spawn("cmd", ["/c", "start", "", WEB], { detached: true, stdio: "ignore", windowsHide: true }).unref(); else cp.spawn(MAC ? "open" : "xdg-open", [WEB], { detached: true, stdio: "ignore" }).unref(); };
const instalada = () => { try { return fs.readFileSync(path.join(DATOS, "version"), "utf8").trim(); } catch { return ""; } };

function pedirJson(url, { metodo = "GET", body, token } = {}) {
  return new Promise((ok, mal) => {
    const u = new URL(url), datos = body ? JSON.stringify(body) : null;
    const r = https.request(u, { method: metodo, headers: { ...(datos ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(datos) } : {}), ...(token ? { Authorization: "Bearer " + token } : {}) }, timeout: 30000 }, (s) => {
      let b = ""; s.on("data", (d) => (b += d)); s.on("end", () => { try { ok(JSON.parse(b)); } catch { mal(new Error("Respuesta rara del servidor (" + s.statusCode + ")")); } });
    });
    r.on("error", mal); r.on("timeout", () => r.destroy(new Error("El servidor tardo demasiado"))); if (datos) r.write(datos); r.end();
  });
}
function bajar(url, destino, avance) {
  return new Promise((ok, mal) => {
    https.get(url, (s) => {
      if (s.statusCode >= 300 && s.statusCode < 400 && s.headers.location) { s.resume(); return bajar(new URL(s.headers.location, url).href, destino, avance).then(ok, mal); }
      if (s.statusCode !== 200) { s.resume(); return mal(new Error("Descarga fallida (" + s.statusCode + ")")); }
      const total = +s.headers["content-length"] || 0; let van = 0; const w = fs.createWriteStream(destino);
      s.on("data", (d) => { van += d.length; if (total) avance(van / total); }); s.pipe(w); w.on("finish", () => w.close(ok)); w.on("error", mal);
    }).on("error", mal);
  });
}

// baja el motor de esta version con la sesion y lo deja listo
async function instalar(token, avance = () => {}) {
  avance("Pidiendo tu copia de EnClips", 2);
  const r = await pedirJson(`${SERVIDOR}/licencia?motor=${VER}`, { token });
  if (!r.ok) throw Object.assign(new Error(r.motivo || "No pude bajar EnClips."), { sinSesion: true });
  const zip = path.join(os.tmpdir(), `enclips-${VER}-${crypto.randomBytes(3).toString("hex")}.zip`);
  await bajar(r.url, zip, (f) => avance("Bajando EnClips", 5 + Math.round(f * 60)));
  avance("Descomprimiendo", 68);
  // carpeta temporal unica por intento: una corrida anterior cortada (o dos a la vez) dejaba "app-nueva" trabada (ENOTEMPTY en Mac)
  const borrar = (p) => { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { anotar("no pude borrar " + p + ": " + e.message); } };
  try { for (const e of fs.readdirSync(DATOS)) if (e.startsWith("app-nueva")) borrar(path.join(DATOS, e)); } catch {}
  const tmp = path.join(DATOS, "app-nueva-" + crypto.randomBytes(4).toString("hex")); fs.mkdirSync(tmp, { recursive: true });
  const t = cp.spawnSync(WIN ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar", ["-x", "-f", zip, "-C", tmp], { encoding: "utf8", windowsHide: true }); fs.rmSync(zip, { force: true });
  if (t.status !== 0) throw new Error("No pude descomprimir EnClips: " + String(t.stderr || "").slice(0, 200));
  // el motor (piezas pesadas ya instaladas) se conserva; solo se pisan los archivos de EnClips
  fs.mkdirSync(MOTOR, { recursive: true }); fs.cpSync(path.join(tmp, "motor"), MOTOR, { recursive: true, force: true }); borrar(path.join(tmp, "motor"));
  fs.mkdirSync(APP, { recursive: true });
  for (const e of fs.readdirSync(APP)) if (e !== "node_modules") fs.rmSync(path.join(APP, e), { recursive: true, force: true });
  for (const e of fs.readdirSync(tmp)) fs.cpSync(path.join(tmp, e), path.join(APP, e), { recursive: true, force: true });
  borrar(tmp);
  avance("Instalando sus piezas", 75);
  const npm = cp.spawnSync(WIN ? "npm.cmd" : "npm", ["install", "--omit=dev", "--no-audit", "--no-fund"], { cwd: APP, shell: WIN, encoding: "utf8", windowsHide: true });
  anotar("npm install " + npm.status + " " + String(npm.stderr || "").slice(-400));
  if (npm.status !== 0) throw new Error("No pude instalar las piezas de EnClips (revisa tu internet).");
  fs.writeFileSync(path.join(DATOS, "version"), VER);
  avance("Listo", 100);
}
// EnClips arranca solo al prender la compu (aprobado por el dueno 2026-12-09): Inicio de Windows o LaunchAgent de Mac
function registrarInicio() {
  try {
    const node = process.execPath, srv = path.join(APP, "servidor-local.js");
    if (WIN) {
      const dir = path.join(process.env.APPDATA || "", "Microsoft", "Windows", "Start Menu", "Programs", "Startup");
      if (!fs.existsSync(dir)) return;
      const q = (x) => '""' + x + '""';
      fs.writeFileSync(path.join(dir, "EnClips.vbs"), `Set sh = CreateObject("WScript.Shell")\r\nsh.Environment("PROCESS")("EDITOR_MP_MOTOR") = "${MOTOR}"\r\nsh.Environment("PROCESS")("ENCLIPS_PLUGIN_DATA") = "${DATOS}"\r\nsh.CurrentDirectory = "${APP}"\r\nsh.Run "${q(node)} ${q(path.join(DATOS, "prender.js"))}", 0, False\r\n`);
    } else if (MAC) {
      const dir = path.join(os.homedir(), "Library", "LaunchAgents"); fs.mkdirSync(dir, { recursive: true });
      const x = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
      fs.writeFileSync(path.join(dir, "com.enclips.motor.plist"), `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>Label</key><string>com.enclips.motor</string><key>ProgramArguments</key><array><string>${x(node)}</string><string>${x(path.join(DATOS, "prender.js"))}</string></array><key>WorkingDirectory</key><string>${x(APP)}</string><key>EnvironmentVariables</key><dict><key>ENCLIPS_PLUGIN_DATA</key><string>${x(DATOS)}</string><key>EDITOR_MP_MOTOR</key><string>${x(MOTOR)}</string><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:${x(path.dirname(node))}</string></dict><key>RunAtLoad</key><true/><key>StandardOutPath</key><string>${x(LOG)}</string><key>StandardErrorPath</key><string>${x(LOG)}</string></dict></plist>\n`);
    }
  } catch (e) { anotar("inicio automatico: " + e.message); }
}
function prenderMotor() {
  registrarInicio();
  const out = fs.openSync(LOG, "a");
  cp.spawn(process.execPath, [path.join(APP, "servidor-local.js")], { cwd: APP, detached: true, stdio: ["ignore", out, out], windowsHide: true, env: { ...process.env, EDITOR_MP_MOTOR: MOTOR, ENCLIPS_PRENDER: __filename } }).unref();
}
async function esperarMotor() { for (let i = 0; i < 40; i++) { await espera(1000); const s = await salud(); if (s && s.modo !== "instalador") return true; } return false; }

// modo instalador: servidor chico que atiende a la web hasta que el motor esta instalado
function servirInstalador() {
  const ORIGENES = new Set([WEB, "https://app.enclips.com"]);
  const est = { etapa: "Esperando que entres con tu mail", pct: 0, error: null, listo: false }; let ticket = null, email = null;
  const maquina = crypto.createHash("sha256").update(os.hostname() + "|" + os.userInfo().username + "|" + os.cpus()[0].model).digest("hex").slice(0, 32);
  const srv = http.createServer(async (req, res) => {
    const o = req.headers.origin; if (o && ORIGENES.has(o)) { res.setHeader("Access-Control-Allow-Origin", o); res.setHeader("Vary", "Origin"); }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS"); res.setHeader("Access-Control-Allow-Headers", "Content-Type"); res.setHeader("Access-Control-Allow-Private-Network", "true");
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    if (o && !ORIGENES.has(o)) { res.writeHead(403); return res.end(); }
    const json = (c, d) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(d)); };
    const cuerpo = () => new Promise((ok) => { let b = ""; req.on("data", (d) => (b += d)); req.on("end", () => { try { ok(JSON.parse(b || "{}")); } catch { ok({}); } }); });
    const u = new URL(req.url, "http://x");
    try {
      if (u.pathname === "/salud") return json(200, { ok: true, motor: "enclips", modo: "instalador", version: VER, plataforma: process.platform });
      if (u.pathname === "/progreso") return json(200, est);
      if (u.pathname === "/ipc/__apagar") { json(200, { ok: true }); return setTimeout(() => process.exit(0), 200); }
      if (u.pathname === "/codigo" && req.method === "POST") {
        const b = await cuerpo(); email = String(b.email || "").trim().toLowerCase();
        const r = await pedirJson(SERVIDOR + "/codigo", { metodo: "POST", body: { email } });
        if (!r.ok) return json(200, { ok: false, motivo: r.motivo || "No pude mandarte el codigo." });
        ticket = r.ticket; return json(200, { ok: true });
      }
      if (u.pathname === "/entrar" && req.method === "POST") {
        const b = await cuerpo();
        const r = await pedirJson(SERVIDOR + "/entrar", { metodo: "POST", body: { email, codigo: String(b.codigo || "").trim(), ticket, maquina } });
        if (!r.ok) return json(200, { ok: false, motivo: r.motivo || "Ese codigo no es correcto." });
        fs.mkdirSync(path.dirname(CUENTA), { recursive: true }); fs.writeFileSync(CUENTA, JSON.stringify({ email: r.email, token: r.token }));
        json(200, { ok: true });
        est.error = null;
        instalar(r.token, (etapa, pct) => Object.assign(est, { etapa, pct }))
          .then(async () => { srv.close(); await espera(500); prenderMotor(); est.listo = true; setTimeout(() => process.exit(0), 3000); })
          .catch((e) => { anotar("instalar: " + e.message); est.error = e.message; });
        return;
      }
      json(404, { ok: false });
    } catch (e) { json(200, { ok: false, motivo: e.message }); }
  });
  srv.on("error", (e) => { anotar("instalador: " + e.message); process.exit(0); });
  srv.listen(PUERTO, "127.0.0.1", () => anotar("instalador esperando en " + PUERTO));
}

(async () => {
  if (SERVIR) return servirInstalador();
  const pub = await ultimaPublicada();
  if (pub && mayor(pub, VER)) { anotar("version nueva publicada " + pub + " (tenia " + VER + "): se actualiza sola"); VER = pub; }
  if (pub && PLUGIN_VER && mayor(pub, PLUGIN_VER)) actualizarPlugin();
  const viva = await salud();
  if (viva && viva.version === VER) { if (viva.modo !== "instalador" && instalada() === VER) registrarInicio(); abrirWeb(); console.log(viva.modo === "instalador" ? "EnClips espera que entres con tu mail en " + WEB : "EnClips ya esta prendido."); return; }
  if (viva) { await apagar(); await espera(1500); }

  if (instalada() !== VER) {
    const ses = leerJson(CUENTA);
    let hecho = false;
    if (ses && ses.token) {
      console.log("EnClips: preparando la version " + VER + " (la primera vez tarda unos minutos)...");
      try { await instalar(ses.token); hecho = true; } catch (e) { anotar("instalar con sesion: " + e.message); if (!e.sinSesion) { console.log("EnClips: " + e.message); return; } }
    }
    if (!hecho) {
      const out = fs.openSync(LOG, "a");
      cp.spawn(process.execPath, [__filename, "--servir"], { detached: true, stdio: ["ignore", out, out], windowsHide: true, env: process.env }).unref();
      await espera(800); abrirWeb();
      console.log("EnClips: entra con tu mail en " + WEB + " para terminar de instalarlo.");
      return;
    }
  }
  prenderMotor();
  if (await esperarMotor()) { abrirWeb(); console.log("EnClips esta prendido: " + WEB); }
  else console.log("EnClips: el motor no respondio. Detalle en " + LOG);
})();
