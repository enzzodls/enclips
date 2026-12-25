/* ===== Asistente de edicion 0.5.0: un video, pantalla completa, paso a paso =====
   0.18.0 (dueno, 2026-12-24): menos preguntas. 1 Tu video · 2 Simple o avanzado · 3 Tu estilo (mirando muestras) · 4 Editar.
   En vez de un estilo se puede copiar un video de referencia (AS.modo === "ref"). La pantalla 5 es editando / resultado. */
// 0.5.0 (cambio del dueno): el cliente NO espera nada. Video + recursos, preguntas para tocar, estilo, y listo:
// el corte de muletillas/repeticiones, el analisis y la edicion los hace la IA sola despues, en la cola.
const PASOS_AS = ["Tu video", "Simple o avanzado", "Tu estilo", "Editar"], FIN_AS = 5;
let AS = null; // estado del asistente abierto
const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const esVid = (n) => /\.(mp4|mov|m4v|webm)$/i.test(n);

async function abrirAsistente(id, ids) {
  if (!id) return;
  if (!claudeOk() && !confirm("EnClips todavia no esta conectado a tu cuenta de IA y sin eso no puede editar. Seguir igual?")) return;
  const t = S.trabajos.find((x) => x.id === id);
  AS = { id, paso: 1, d: null, quitar: null, resp: {}, multi: {}, otra: {}, frase: "", libre: "", idea: "", refNota: "", estilo: "auto", salida: op.salida || "9:16", marcaId: [t && t.marcaId, op.marcaId].find((x) => x && (S.marcas || []).some((m) => m.id === x)) || "principal", musica: "no", modo: "estilo", tipo: "simple", estilo18: "", pedido: false, ids: ids && ids.length ? ids : [id] };
  let caja = document.getElementById("asis"); if (!caja) { caja = document.createElement("div"); caja.id = "asis"; document.body.appendChild(caja); }
  document.body.classList.add("con-asis");
  await datosAs(); pintarAs(); vigilarAs();
}
function cerrarAsistente() { const c = document.getElementById("asis"); if (c) c.remove(); document.body.classList.remove("con-asis"); clearInterval(vigilarAs.t); AS = null; refrescar(true); }
async function datosAs() {
  const d = await api.asistente(AS.id); AS.d = d;
  if (d.etapa === "listo" && !AS.quitar) AS.quitar = new Set(d.quitar || []);
  if (d.brief && !AS.cargadoBrief) { AS.cargadoBrief = true; for (const r of d.brief.respuestas || []) AS.resp[r.pregunta] = r.respuesta; AS.frase = d.brief.frase_clave || ""; AS.libre = d.brief.libre || ""; AS.refNota = d.brief.referencias_nota || ""; AS.idea = d.brief.idea_central || ""; }
  if (d.analisis && !AS.idea) AS.idea = d.analisis.idea_central || "";
}
// mientras escucha/analiza, o mientras se edita: refresca solo lo que hace falta
function vigilarAs() {
  clearInterval(vigilarAs.t);
  vigilarAs.t = setInterval(async () => {
    if (!AS) return clearInterval(vigilarAs.t);
    if (AS.paso === FIN_AS) return pintarFinal();
    return;
    const antes = AS.d && AS.d.etapa;
    if (antes === "listo" || antes === "error") { const e = document.getElementById("as-estado"); if (e) e.innerHTML = estadoMini(); return; }
    try { await datosAs(); } catch { return; }
    const e = document.getElementById("as-estado"); if (e) e.innerHTML = estadoMini();
    if (AS.d.etapa !== antes && (AS.paso === 3 || AS.paso === 4)) pintarAs();
  }, 1500);
}
function estadoMini() {
  const e = AS.d && AS.d.etapa;
  if (e === "listo") return `<span class="as-ok">&#10003; Ya escuche tu video${AS.d.analisis && AS.d.analisis.ok ? " y prepare los cortes" : ""}</span>`;
  if (e === "error") return `<span class="as-mal">No pude escuchar el video: ${esc(AS.d.error || "")}</span>`;
  return `<span class="spin"></span>${e === "analizando" ? "EnClips esta revisando cada palabra de tu video..." : "Escuchando tu video..."}`;
}
function cabeceraAs() {
  return `<div class="as-top"><div class="as-logo"><img src="logo-icono.png" alt="">EnClips</div><div class="as-pasos">${PASOS_AS.map((n, i) => `<div class="as-p ${i + 1 < AS.paso ? "h" : i + 1 === AS.paso ? "c" : ""}"><i>${i + 1 < AS.paso ? "&#10003;" : i + 1}</i><span>${n}</span></div>`).join("")}</div><button class="as-x" id="as-cerrar" title="Cerrar (lo que hiciste queda guardado)">&times;</button></div>`;
}
// cuanto gasta editar lo que esta en el asistente (los clips de un mismo video son un solo pack); cambios despues, gratis
function costoAs() { return ""; }
function pieAs(siguiente, opc = {}) {
  return `<div class="as-pie"><div class="as-est">${AS.paso < FIN_AS ? "Despues de tocar Editar no tenes que esperar: EnClips corta, edita y revisa solo." : ""}${opc.costo ? costoAs() : ""}</div><div class="fila">${AS.paso > 1 && !opc.sinAtras ? '<button class="s" id="as-atras">Atras</button>' : ""}${opc.extra || ""}${siguiente ? `<button class="b grande" id="as-sig" ${opc.desactivado ? "disabled" : ""}>${siguiente}</button>` : ""}</div></div>`;
}
function pintarAs() {
  const c = document.getElementById("asis"); if (!c || !AS) return;
  const t = S.trabajos.find((x) => x.id === AS.id) || {};
  let cuerpo = "", pie = "";
  if (AS.paso === 1) {
    const rs = AS.d.recursos || [];
    const paq = AS.ids.length > 1;
    cuerpo = `<div class="as-centro ancho"><h1>${paq ? `Paquete de ${AS.ids.length} clips` : "Tu video"}</h1><p class="sub">${paq ? "Lo que contestes ahora vale para TODOS los clips: se editan juntos, sin repetir el paso a paso." : esc(t.nombre || "") + "."} Si tenes fotos, capturas o clips para meter, sumalos aca (opcional): EnClips los ubica solo.</p>
      <div class="as-dos">${paq ? `<div class="as-paquete">${AS.ids.map((x) => { const c = S.trabajos.find((y) => y.id === x) || {}; return `<div class="as-pq" data-pqplay="${x}" title="Ver el clip" style="cursor:pointer;position:relative"><img src="${furl(S.datos + "/trabajos/" + x + "/mini.jpg")}" onerror="this.style.visibility='hidden'"><b style="position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);background:rgba(0,0,0,.6);color:#fff;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:14px">&#9654;</b><span>${esc((c.nombre || "").replace(/\.mp4$/i, ""))}</span></div>`; }).join("")}</div>` : `<div class="as-video"><video id="as-player" src="${furl(AS.d.video || t.video)}" controls playsinline preload="metadata"></video></div>`}
      <div><div class="as-zona" id="as-zrec"><b>Fotos o videos para meter</b><span class="sub">Solta archivos aca</span><div class="fila" style="justify-content:center"><button class="s chico" id="as-recf">Elegir archivos</button><button class="s chico" id="as-recc">Elegir una carpeta</button></div></div>
      <div class="as-thumbs">${rs.map((r) => `<div class="as-th">${esVid(r.nombre) ? `<video src="${furl(r.ruta)}#t=0.5" muted preload="metadata"></video>` : `<img src="${furl(r.ruta)}">`}<span>${esc(r.nombre)}</span><button data-qrec="${esc(r.nombre)}" title="Sacar">&times;</button></div>`).join("")}</div></div></div></div>`;
    pie = pieAs("Siguiente");
  }
  if (AS.paso === 2) { const r = pasoTipoAs(); cuerpo = r.cuerpo; pie = r.pie; }
  if (AS.paso === 3) { const r = AS.modo === "ref" ? pasoRefAs() : pasoEstiloAs(); cuerpo = r.cuerpo; pie = r.pie; }
  if (AS.paso === 4) { const r = pasoEditarAs(); cuerpo = r.cuerpo; pie = r.pie; }
  if (AS.paso === FIN_AS) { c.innerHTML = cabeceraAs() + `<div class="as-cuerpo" id="as-final"></div>`; ligarComunes(c); return pintarFinal(true); }
  const fo = document.activeElement && c.contains(document.activeElement) && document.activeElement.id, fs = fo && document.activeElement.selectionStart;
  c.innerHTML = cabeceraAs() + `<div class="as-cuerpo">${cuerpo}</div>` + pie;
  ligarComunes(c); ligarPaso(c);
  if (fo) { const e = document.getElementById(fo); if (e && e.focus) { e.focus(); try { if (fs != null) e.setSelectionRange(fs, fs); } catch {} } }
}
function ligarComunes(c) {
  const x = document.getElementById("as-cerrar"); if (x) x.onclick = () => { if (AS.paso === FIN_AS || confirm("Cerrar? Lo que hiciste queda guardado y podes seguir despues desde Inicio.")) cerrarAsistente(); };
  const at = document.getElementById("as-atras"); if (at) at.onclick = () => acc(async () => { await guardarPaso(); AS.paso--; pintarAs(); });
  const pg = document.getElementById("as-prog"); if (pg) pg.onclick = () => acc(async () => { leerBrief(); await api.asistenteBrief(AS.id, armarBrief()); await editarAs(true); });
  const sg = document.getElementById("as-sig"); if (sg) sg.onclick = () => acc(async () => { if ((await guardarPaso(true)) === false) return; AS.paso++; pintarAs(); });
}
async function recargarRecursos() { const d = await api.asistente(AS.id); AS.d.recursos = d.recursos; AS.d.referencias = d.referencias; pintarAs(); }
function soltar(z, fn) { z.ondragover = (e) => { e.preventDefault(); z.classList.add("sobre"); }; z.ondragleave = () => z.classList.remove("sobre"); z.ondrop = (e) => { e.preventDefault(); z.classList.remove("sobre"); const rs = [...e.dataTransfer.files].map((f) => api.rutaDe(f)); acc(async () => { await fn(rs); await recargarRecursos(); }); }; }
function ligarPaso(c) {
  if (AS.paso === 1) {
    const z = document.getElementById("as-zrec");
    // soltar una carpeta: la ruta es un directorio y recursosAgregar la ignora; se resuelve con recursosCarpeta(abre el selector)
    soltar(z, async (rs) => { const n = await api.recursosAgregar(AS.id, rs); if (!n) aviso("Para una carpeta usa el boton Elegir una carpeta.", true); });
    document.getElementById("as-recf").onclick = (e) => { e.stopPropagation(); acc(async () => { await api.recursosAgregar(AS.id); await recargarRecursos(); }); };
    document.getElementById("as-recc").onclick = (e) => { e.stopPropagation(); acc(async () => { const n = await api.recursosCarpeta(AS.id); if (n) aviso(n + " archivo(s) agregado(s)."); await recargarRecursos(); }); };
    c.querySelectorAll("[data-pqplay]").forEach((b) => (b.onclick = () => { const t = S.trabajos.find((y) => y.id === b.dataset.pqplay); if (t && t.video) verVideoModal(t.video, t.nombre); else aviso("Este clip todavia no tiene video para ver.", true); }));
    c.querySelectorAll("[data-qrec]").forEach((b) => (b.onclick = () => acc(async () => { await api.recursosQuitar(AS.id, b.dataset.qrec); await recargarRecursos(); })));
  }
  if (AS.paso === 2) ligarTipoAs(c);
  if (AS.paso === 3) AS.modo === "ref" ? ligarRefAs(c) : ligarEstiloAs(c);
  if (AS.paso === 4) ligarEditarAs(c);
}
async function guardarPaso(avanzar) {
  if (AS.paso === 3 && AS.modo === "ref") { const n = document.getElementById("as-refnota"); if (n) AS.refNota = n.value; if (avanzar && !(AS.d.referencias || []).length && !AS.d.refsMarca) { aviso("Suma el video que queres copiar (archivo o link).", true); return false; } }
  if (AS.paso === 3 && AS.modo !== "ref" && avanzar && !est18(AS.estilo18)) { aviso("Toca el estilo que mas te guste.", true); return false; }
  if (AS.paso === 4) leerBrief();
  if (AS.paso > 1) await api.asistenteBrief(AS.id, armarBrief());
  if (AS.paso === 4 && avanzar) return editarAs();
  return true;
}

/* ---------- paso 3: cortes ---------- */
const TIPO_CORTE = { muletilla: "muletilla", repeticion: "repeticion", toma: "toma repetida", arranque: "arranque en falso", fuera: "fuera del video", corte: "corte" };
function resumenCortes() {
  const ws = AS.d.words || [], q = AS.quitar || new Set(); let seg = 0; const cnt = {};
  const mot = (AS.d.analisis && AS.d.analisis.motivos) || {};
  q.forEach((i) => { const w = ws[i]; if (!w) return; seg += w.e - w.s; const k = mot[i] || "corte"; cnt[k] = (cnt[k] || 0) + 1; });
  return { seg, cnt, n: q.size };
}
function pasoCortes() {
  const e = AS.d.etapa;
  if (e !== "listo" && e !== "error") return { cuerpo: `<div class="as-centro"><h1>Buscando muletillas y repeticiones</h1><p class="sub">EnClips escucha tu video palabra por palabra y marca lo que un editor sacaria: "eh", "este", frases repetidas, arranques en falso. En un minuto te lo muestro para que decidas vos.</p><div class="as-espera"><span class="spin grande"></span></div></div>`, pie: pieAs("Siguiente", { desactivado: true }) };
  if (e === "error") return { cuerpo: `<div class="as-centro"><h1>No pude escuchar el video</h1><p class="sub">${esc(AS.d.error || "")}</p><p class="sub">Podes seguir igual: EnClips solo va a sacar los silencios largos.</p></div>`, pie: pieAs("Seguir sin revisar cortes") };
  const ws = AS.d.words || [], r = resumenCortes(), mot = (AS.d.analisis && AS.d.analisis.motivos) || {}, dur = AS.d.duracion || (ws.length ? ws[ws.length - 1].e : 0);
  const partes = Object.entries(r.cnt).map(([k, n]) => `${n} ${TIPO_CORTE[k] || k}${n > 1 && !/s$/.test(TIPO_CORTE[k] || k) ? (/[aeiou]$/.test(TIPO_CORTE[k] || k) ? "s" : "es") : ""}`).join(", ");
  let html = "", prev = null;
  ws.forEach((w, i) => { if (prev && w.s - prev.e > 0.7) html += `<span class="as-pausa" title="Pausa de ${(w.s - prev.e).toFixed(1)} s (se corta sola)">&middot;&middot;&middot;</span>`; html += `<span class="as-w ${AS.quitar.has(i) ? "q" : ""}" data-w="${i}" title="${mmss(w.s)}${AS.quitar.has(i) && mot[i] ? " · " + esc(TIPO_CORTE[mot[i]] || mot[i]) : ""}">${esc(w.w)}</span> `; prev = w; });
  const sinIA = AS.d.analisis && !AS.d.analisis.ok;
  return {
    cuerpo: `<div class="as-cortes"><div class="as-cizq"><h1>Lo que sacamos</h1><p class="sub">En <s class="as-leyenda">rojo tachado</s> va lo que se corta. Toca una palabra para sacarla o devolverla (con Shift tocas un tramo entero). Al darle play, el video ya saltea lo cortado: escucha como queda.</p>
      <div class="as-stats"><div><b>${r.n}</b><span>palabras afuera</span></div><div><b>${mmss(dur)} &rarr; ${mmss(Math.max(0, dur - r.seg))}</b><span>aprox. (sin contar silencios)</span></div></div>
      ${partes ? `<p class="sub" style="margin:0 0 12px">${esc(partes)}</p>` : ""}${sinIA ? '<p class="sub as-mal">Claude no pudo revisar las repeticiones: marque solo las muletillas. Podes marcar vos lo que se repite.</p>' : ""}
      <div class="as-video chico"><video id="as-player" src="${furl(AS.d.video)}" controls playsinline></video></div>
      <label class="as-check"><input type="checkbox" id="as-saltar" ${AS.saltar === false ? "" : "checked"}> Saltear lo cortado al reproducir</label>
      <div class="fila" style="margin-top:12px"><button class="s chico" id="as-reset">Volver a lo que propuso EnClips</button><button class="s chico" id="as-nada">No cortar ninguna palabra</button></div></div>
      <div class="as-texto" id="as-texto">${html}</div></div>
      <div class="as-cuadros-caja"><h3>Cada corte, cuadro por cuadro</h3><p class="sub" style="margin:0 0 10px">Como queda la imagen justo antes y justo despues de cada corte. Toca un cuadro para verlo en el video, o "Devolver" si ese corte no te gusta.</p><div class="as-cuadros" id="as-cuadros"></div></div>`,
    pie: pieAs("Siguiente: lo que queres transmitir"),
  };
}
// tramos cortados seguidos = un corte (las palabras marcadas que se tocan van juntas)
function gruposCorte() {
  const ws = AS.d.words || [], idx = [...AS.quitar].sort((a, b) => a - b), g = [];
  for (const i of idx) { const w = ws[i]; if (!w) continue; const u = g[g.length - 1]; if (u && i === u.fin + 1) { u.fin = i; u.e = w.e; u.txt += " " + w.w; } else g.push({ ini: i, fin: i, s: w.s, e: w.e, txt: w.w }); }
  return g;
}
// saca los cuadros en el navegador con un video oculto (sin pedirle nada al motor)
async function cuadrosCortes() {
  const caja = document.getElementById("as-cuadros"); if (!caja) return;
  const gs = gruposCorte().slice(0, 40), mot = (AS.d.analisis && AS.d.analisis.motivos) || {};
  if (!gs.length) { caja.innerHTML = '<p class="sub">No hay cortes de palabras: solo se sacan los silencios largos.</p>'; return; }
  caja.innerHTML = gs.map((g, k) => `<div class="as-cq" data-g="${k}"><div class="as-cq-img"><canvas data-c="${k}a"></canvas><span>&rarr;</span><canvas data-c="${k}b"></canvas></div><div class="as-cq-tx"><b>${mmss(g.s)}</b> ${esc(TIPO_CORTE[mot[g.ini]] || "corte")}: <s>${esc(g.txt.slice(0, 70))}</s></div><button class="s chico" data-dev="${k}">Devolver</button></div>`).join("");
  caja.onclick = (e) => { const d = e.target.closest("[data-dev]"); const pl = document.getElementById("as-player");
    if (d) { const g = gs[+d.dataset.dev]; for (let i = g.ini; i <= g.fin; i++) AS.quitar.delete(i); return pintarAs(); }
    const q = e.target.closest("[data-g]"); if (q && pl) { pl.currentTime = Math.max(0, gs[+q.dataset.g].s - 1.5); pl.play().catch(() => {}); } };
  const v = document.createElement("video"); v.crossOrigin = "anonymous"; v.muted = true; v.preload = "auto"; v.src = furl(AS.d.video);
  const ir = (t) => new Promise((ok) => { const f = () => { v.removeEventListener("seeked", f); ok(); }; v.addEventListener("seeked", f); v.currentTime = Math.max(0, t); setTimeout(f, 4000); });
  await new Promise((ok) => { v.onloadeddata = ok; v.onerror = ok; setTimeout(ok, 8000); });
  const yo = (cuadrosCortes.vuelta = (cuadrosCortes.vuelta || 0) + 1);
  for (let k = 0; k < gs.length; k++) for (const [lado, t] of [["a", gs[k].s - 0.06], ["b", gs[k].e + 0.06]]) {
    if (yo !== cuadrosCortes.vuelta) return; await ir(t);
    const cv = caja.querySelector(`[data-c="${k}${lado}"]`); if (!cv || !v.videoWidth) continue;
    const h = 96, w = Math.round((v.videoWidth / v.videoHeight) * h); cv.width = w; cv.height = h;
    try { cv.getContext("2d").drawImage(v, 0, 0, w, h); } catch {}
  }
}
function ligarCortes(c) {
  const tx = document.getElementById("as-texto"); if (!tx) return;
  cuadrosCortes();
  const pl = document.getElementById("as-player"), ws = AS.d.words || [];
  tx.onclick = (e) => { const s = e.target.closest("[data-w]"); if (!s) return; const i = +s.dataset.w;
    const ids = e.shiftKey && AS.ult != null ? Array.from({ length: Math.abs(i - AS.ult) + 1 }, (_, k) => Math.min(i, AS.ult) + k) : [i];
    const poner = !AS.quitar.has(i); ids.forEach((k) => (poner ? AS.quitar.add(k) : AS.quitar.delete(k))); AS.ult = i;
    const top = tx.scrollTop; pintarAs(); const t2 = document.getElementById("as-texto"); if (t2) t2.scrollTop = top;
    const p2 = document.getElementById("as-player"); if (p2 && ws[i]) { p2.currentTime = Math.max(0, ws[i].s - 1.2); } };
  const sal = document.getElementById("as-saltar"); sal.onchange = () => (AS.saltar = sal.checked);
  document.getElementById("as-reset").onclick = () => { AS.quitar = new Set((AS.d.analisis && AS.d.analisis.quitar) || []); pintarAs(); };
  document.getElementById("as-nada").onclick = () => { AS.quitar = new Set(); pintarAs(); };
  // vista previa del corte: al reproducir, saltea las palabras marcadas
  const rangos = [...AS.quitar].sort((a, b) => a - b).map((i) => ws[i]).filter(Boolean);
  if (pl) pl.ontimeupdate = () => { if (AS.saltar === false) return; const t = pl.currentTime; const r = rangos.find((w) => t >= w.s - 0.02 && t < w.e); if (r) { let fin = r.e; for (const w of rangos) if (w.s <= fin + 0.15 && w.e > fin) fin = w.e; pl.currentTime = fin + 0.01; } };
  // la palabra que suena se marca en el texto
  if (pl) pl.addEventListener("timeupdate", () => { const t = pl.currentTime; const i = ws.findIndex((w) => t >= w.s && t <= w.e + 0.05); const prev = tx.querySelector(".as-w.son"); if (prev && +prev.dataset.w !== i) prev.classList.remove("son"); if (i >= 0) { const el = tx.querySelector(`[data-w="${i}"]`); if (el && !el.classList.contains("son")) { el.classList.add("son"); const r = el.getBoundingClientRect(), rb = tx.getBoundingClientRect(); if (r.top < rb.top || r.bottom > rb.bottom) el.scrollIntoView({ block: "center" }); } } });
}

/* ---------- paso 4: brief ---------- */
// 0.15: las preguntas cambian segun el nivel elegido antes (basico = pocas; avanzado = direccion de arte completa)
function leerBrief() { const l = document.getElementById("as-libre"); if (l) AS.libre = l.value.trim(); }
function armarBrief() {
  return { respuestas: Object.entries(AS.resp).filter(([, r]) => r).map(([pregunta, respuesta]) => ({ pregunta, respuesta })), frase_clave: AS.frase, idea_central: AS.idea, libre: AS.libre, referencias_nota: AS.refNota };
}
/* ---------- paso 2: simple, avanzado o copiar un video ---------- */
// muestras en el orden del catalogo: si el motor de esa compu todavia no se actualizo, igual encuentra la suya
const MU18 = ["limpio", "vidriera", "susurro", "pluma", "telon", "calma", "titular", "dos-tonos", "retrato", "contraluz", "impacto", "medianoche", "a-fondo", "mazo", "pantallas", "tablero", "primer-plano", "dos-pisos"];
const mu18 = (id) => (MU18.includes(id) ? id : MU18[cat18().findIndex((e) => e.id === id)] || MU18[0]);
const cat18 = () => (AS && AS.d && AS.d.estilos18) || [];
const est18 = (id) => cat18().find((e) => e.id === id);
const TIPOS_AS = [
  ["simple", "Simple", "Vos hablando y textos bien puestos", "Corta las pausas y pone los textos con un estilo prolijo. Para publicar seguido.", "susurro"],
  ["avanzado", "Avanzado", "Cada idea, dibujada en pantalla", "Arma escenas y animaciones a medida de lo que decís. Tarda más y es para el video que querés que explote.", "impacto"],
];
function pasoTipoAs() {
  const av = puede("avanzado"), hay = cat18().length > 0; if (!hay) AS.modo = "ref";
  return {
    cuerpo: `<div class="as-centro ancho"><h1>¿Cómo querés tu video?</h1><p class="sub">Tocá uno. En el próximo paso ves los estilos en movimiento.</p>
      ${hay ? `<div class="as-tipos">${TIPOS_AS.map(([k, n, s, d, v]) => { const b = k === "avanzado" && !av; return `<button class="as-nivel as-tipo ${AS.modo !== "ref" && AS.tipo === k ? "act" : ""} ${b ? "bloq" : ""}" data-tipo="${k}"><video class="as-nivel-vid" src="estilos/18/${v}.mp4" poster="estilos/18/${v}.jpg" muted loop playsinline autoplay preload="metadata"></video><div class="as-nivel-txt"><b>${n}${b ? " " + CORONA : ""}</b><i>${s}</i><span>${d}</span><span>9 estilos para elegir</span></div></button>`; }).join("")}</div>`
        : `<div class="aviso-caja">Los estilos nuevos llegan con la última versión de EnClips. Cerrá y volvé a abrir EnClips para sumarlos.</div>`}
      <button class="as-op as-copiar ${AS.modo === "ref" ? "act" : ""}" data-tipo="ref"><b>Copiar un video que me gusta</b><span>Pasás un link o un archivo y EnClips lo edita parecido, con tus colores.</span></button></div>`,
    pie: pieAs("Siguiente"),
  };
}
function ligarTipoAs(c) {
  c.querySelectorAll("[data-tipo]").forEach((b) => (b.onclick = () => { const k = b.dataset.tipo; if (k === "avanzado" && !puede("avanzado")) return mejorar("creador", "La edicion avanzada");
    if (k === "ref") AS.modo = "ref"; else { AS.modo = "estilo"; if (AS.tipo !== k) AS.estilo18 = ""; AS.tipo = k; }
    acc(async () => { AS.paso = 3; pintarAs(); }); }));
}
/* ---------- paso 3: el estilo, mirando muestras en movimiento ---------- */
function pasoEstiloAs() {
  const l = cat18().filter((e) => e.tipo === AS.tipo);
  return {
    cuerpo: `<div class="as-centro ancho"><h1>Elegí tu estilo</h1><p class="sub">Es el mismo video en los ${l.length} estilos ${AS.tipo === "simple" ? "simples" : "avanzados"}. El tuyo sale con tus colores y tus letras.</p>
      <div class="as-18">${l.map((e) => `<button class="as-e18 ${AS.estilo18 === e.id ? "act" : ""}" data-e18="${e.id}"><span class="as-e18-v"><video src="estilos/18/${mu18(e.id)}.mp4" poster="estilos/18/${mu18(e.id)}.jpg" muted loop playsinline preload="none"></video><i class="as-e18-ok">&#10003;</i></span><b>${esc(e.nombre)}</b><span>${esc(e.frase)}</span><em>${esc(e.ideal)}${e.pide ? ". " + esc(e.pide) : ""}</em></button>`).join("")}</div></div>`,
    pie: pieAs("Siguiente", { desactivado: !est18(AS.estilo18) }),
  };
}
function ligarEstiloAs(c) {
  const raiz = c.querySelector(".as-cuerpo"), io = new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting ? x.target.play().catch(() => {}) : x.target.pause())), { root: raiz, threshold: 0.35 });
  c.querySelectorAll(".as-e18 video").forEach((v) => io.observe(v));
  c.querySelectorAll("[data-e18]").forEach((b) => (b.onclick = () => { AS.estilo18 = b.dataset.e18; c.querySelectorAll("[data-e18]").forEach((x) => x.classList.toggle("act", x === b)); const s = document.getElementById("as-sig"); if (s) s.disabled = false; }));
}
/* ---------- paso 3 (otro camino): copiar un video de referencia ---------- */
function pasoRefAs() {
  const refs = AS.d.referencias || [];
  return {
    cuerpo: `<div class="as-centro ancho"><h1>¿Qué video copiamos?</h1><p class="sub">EnClips copia el ritmo, los textos y los efectos. Los colores y las letras son los tuyos.</p>
      <div class="fila" style="gap:8px;flex-wrap:nowrap"><input id="as-reflink" placeholder="Pega un link de Instagram, TikTok o YouTube" style="flex:1;min-width:0"><button class="s chico" id="as-reflinkb">Agregar</button></div>
      <div class="as-zona chica" id="as-zref" style="margin-top:8px"><span>O solta un video aca</span><button class="s chico" id="as-refb">Elegir</button></div>
      <div class="as-thumbs">${refs.map((r) => `<div class="as-th">${esVid(r.nombre) ? `<video src="${furl(r.ruta)}#t=0.5" muted preload="metadata"></video>` : `<img src="${furl(r.ruta)}">`}<span>${esc(r.nombre)}</span><button data-qref="${esc(r.nombre)}" title="Sacar">&times;</button></div>`).join("")}</div>
      ${refs.length ? `<textarea id="as-refnota" class="notas" rows="2" placeholder="Que te gusta de este video? (opcional)">${esc(AS.refNota)}</textarea>` : ""}
      <p class="sub" style="margin:14px 0 8px"><b>Qué tan parecido</b></p>
      <div class="as-parecido">${[["inspirado", "Inspirado", "Toma la idea y el ritmo"], ["parecido", "Parecido", "Copia lo principal"], ["igual", "Casi igual", "Copia todo lo que ve"]].map(([k, n, d]) => `<button class="as-par ${(AS.parecido || "parecido") === k ? "act" : ""}" data-par="${k}"><b>${n}</b><span>${d}</span></button>`).join("")}</div></div>`,
    pie: pieAs("Siguiente"),
  };
}
function ligarRefAs(c) {
  const z = document.getElementById("as-zref"); soltar(z, async (rs) => { const n = await api.referenciasAgregar(AS.id, rs); if (!n) aviso("Solo videos o fotos.", true); });
  document.getElementById("as-refb").onclick = (e) => { e.stopPropagation(); acc(async () => { await api.referenciasAgregar(AS.id); await recargarRecursos(); }); };
  const lb = document.getElementById("as-reflinkb"), li = document.getElementById("as-reflink");
  lb.onclick = () => { const u = li.value.trim(); if (!u) return aviso("Pega el link del video.", true); li.value = ""; const id = AS.id;
    encolarLink("Referencia " + u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 30), () => api.referenciasLink(id, u), async () => { aviso("Referencia agregada."); if (AS && AS.id === id) await recargarRecursos(); }); };
  li.onkeydown = (e) => { if (e.key === "Enter") lb.click(); };
  const rn = document.getElementById("as-refnota"); if (rn) rn.oninput = () => (AS.refNota = rn.value);
  c.querySelectorAll("[data-par]").forEach((b) => (b.onclick = () => { AS.parecido = b.dataset.par; c.querySelectorAll("[data-par]").forEach((x) => x.classList.toggle("act", x === b)); }));
  c.querySelectorAll("[data-qref]").forEach((b) => (b.onclick = () => acc(async () => { await api.referenciasQuitar(AS.id, b.dataset.qref); await recargarRecursos(); })));
}
/* ---------- paso 4: una sola pregunta opcional y Editar ---------- */
function pasoEditarAs() {
  const marcas = S.marcas || [{ id: "principal", nombre: "Mi marca" }], m = marcas.find((x) => x.id === AS.marcaId) || marcas[0] || {}, col = (m.colores ? Object.values(m.colores) : []).slice(0, 4), e = AS.modo === "ref" ? null : est18(AS.estilo18);
  return {
    cuerpo: `<div class="as-centro ancho"><h1>Listo para editar</h1><p class="sub">Con esto alcanza. Lo de abajo es opcional.</p>
      <div class="as-resumen">${e ? `<video src="estilos/18/${mu18(e.id)}.mp4" poster="estilos/18/${mu18(e.id)}.jpg" muted loop playsinline autoplay></video>` : ""}<div>
        <h2 class="as-h2" style="margin-top:0">${e ? "Estilo " + esc(e.nombre) : "Copiando el video que elegiste"}</h2>
        <div class="as-q"><h3>¿Algo que tengamos que saber? <span class="pill">opcional</span></h3><textarea id="as-libre" rows="3" class="notas" placeholder="Ej: que se destaque el numero 30 dias; saca la parte del principio">${esc(AS.libre)}</textarea></div>
        <div class="fila"><label>Marca<select id="as-marca">${marcas.map((x) => `<option value="${x.id}" ${AS.marcaId === x.id ? "selected" : ""}>${esc(x.nombre || x.id)}</option>`).join("")}</select></label>${col.length ? `<span class="as-colores">${col.map((h) => `<i style="background:${esc(h)}"></i>`).join("")}</span>` : ""}
          <label>Musica<select id="as-mus"><option value="no" ${AS.musica === "no" ? "selected" : ""}>Sin musica</option><option value="auto" ${AS.musica === "auto" ? "selected" : ""}>Que la elija EnClips</option>${(S.musica || []).map((x) => `<option value="${esc(x.nombre)}" ${AS.musica === x.nombre ? "selected" : ""}>${esc(x.nombre.replace(/\.\w+$/, ""))}</option>`).join("")}</select></label>
          ${e ? "" : `<label>Salida<select id="as-salida"><option value="9:16" ${AS.salida === "9:16" ? "selected" : ""}>Vertical</option><option value="16:9" ${AS.salida === "16:9" ? "selected" : ""} ${puede("horizontal") ? "" : "disabled"}>Horizontal</option></select></label>`}</div></div></div></div>`,
    pie: pieAs("&#9889; Editar mi video", { costo: true, extra: '<button class="b noche-b grande" id="as-prog" title="Se edita solo esta noche, con toda tu compu y sin apuro">&#9790; Esta noche</button>' }),
  };
}
function ligarEditarAs(c) {
  document.getElementById("as-marca").onchange = (e) => { leerBrief(); AS.marcaId = e.target.value; pintarAs(); };
  document.getElementById("as-mus").onchange = (e) => (AS.musica = e.target.value);
  const sa = document.getElementById("as-salida"); if (sa) sa.onchange = (e) => (AS.salida = e.target.value);
}
async function editarAs(programar) {
  if (AS.ids.length > 1) await api.copiarAPaquete(AS.id, AS.ids); // pedido, referencias y recursos iguales para todo el paquete
  const op = AS.modo === "ref" ? { parecido: AS.parecido || "parecido", nivel: "intermedio", formato: "cabeza", estilo: "auto", salida: AS.salida, versiones: 0, marcaId: AS.marcaId, musica: AS.musica }
    : { estilo18: AS.estilo18, estilo: "auto", salida: "9:16", versiones: 0, marcaId: AS.marcaId, musica: AS.musica };
  if (programar) { const r = await api.programarEdicion(AS.ids, op); AS.ids.forEach((x) => marcado.delete(x)); await cargar(); aviso(`Listo: se edita esta noche a las ${r.hora}. Deja la compu prendida, enchufada y con EnClips abierto (lo demas cerrado).`); cerrarAsistente(); return false; }
  await api.editar(AS.ids, op);
  AS.ids.forEach((x) => marcado.delete(x)); AS.pedido = true; await cargar(); return true;
}

/* ---------- paso 6: editando, resultado y cambios ---------- */
function pintarFinal(forzar) {
  const f = document.getElementById("as-final"); if (!f || !AS) return;
  if (AS.ids.length > 1) {
    const ts = AS.ids.map((x) => S.trabajos.find((y) => y.id === x)).filter(Boolean), listos = ts.filter((x) => x.pipeline === "listo" || x.estado === "terminado").length;
    const k = ts.map((x) => [x.id, x.pipeline, x.progreso].join(":")).join("|"); if (!forzar && k === pintarFinal.k) return; pintarFinal.k = k;
    f.innerHTML = `<div class="as-centro"><h1>${listos === ts.length ? "Tus clips estan listos" : "Editando tus " + ts.length + " clips"}</h1><p class="sub">Se editan de a uno, con lo mismo que contestaste. Podes cerrar y seguir usando la app: aparecen en Inicio y en Videos editados.</p>
      <div class="barra grande"><i style="width:${Math.round((100 * listos) / Math.max(1, ts.length))}%"></i></div><p>${listos} de ${ts.length} listos</p>
      ${ts.map((x) => `<div class="vivo">${x.pipeline === "listo" || x.estado === "terminado" ? "&#10003;" : x.pipeline === "trabajando" ? '<span class="spin"></span>' : x.pipeline === "error" ? "&#10007;" : "&middot;"} ${esc((x.nombre || "").replace(/\.mp4$/i, ""))}</div>`).join("")}
      <div class="fila" style="margin-top:18px"><button class="s" id="as-cerrar2">Cerrar y seguir usando la app</button></div></div>`;
    document.getElementById("as-cerrar2").onclick = cerrarAsistente; return;
  }
  const t = S.trabajos.find((x) => x.id === AS.id); if (!t) return;
  const clave = [t.pipeline, t.estado, t.etapa, t.progreso, t.mensaje, (t.vivo || []).length, t.final].join("|");
  if (!forzar && clave === pintarFinal.k) return; pintarFinal.k = clave;
  if (document.activeElement && document.activeElement.id === "as-cambio") return; // no borrar lo que escribe
  if (t.pipeline === "cola" || t.pipeline === "trabajando") {
    const vivo = (t.vivo || []).slice(-4).map((v) => `<div class="vivo">${esc(v.t)}</div>`).join("");
    f.innerHTML = `<div class="as-centro"><h1>${t.espera_hasta ? "Tu video quedo en espera" : "Editando tu video"}</h1><p class="sub">${t.espera_hasta ? "No se perdio nada." : "EnClips esta usando todo lo que le dijiste."} Podes cerrar esta pantalla y seguir usando la app: te queda en Inicio.</p>
      <div class="barra grande"><i style="width:${t.pipeline === "cola" ? 2 : t.progreso || 5}%"></i></div><p>${t.espera_hasta ? "&#9208; " : '<span class="spin"></span>'}${esc(t.mensaje || "")}</p>${t.espera_hasta ? "" : vivo}
      <div class="fila" style="margin-top:18px"><button class="s" id="as-cerrar2">Cerrar y seguir usando la app</button></div></div>`;
    document.getElementById("as-cerrar2").onclick = cerrarAsistente; return;
  }
  if (t.pipeline === "error" || t.estado === "error") {
    f.innerHTML = `<div class="as-centro"><h1>No salio</h1><p class="sub">${esc(t.mensaje || t.error || "")}</p><div class="fila"><button class="b" id="as-reint">Reintentar</button><button class="s" id="as-sol">Solucionar error</button><button class="s" id="as-cerrar2">Cerrar</button></div></div>`;
    document.getElementById("as-sol").onclick = () => solucionarError(t.mensaje || t.error || "", AS.id);
    document.getElementById("as-reint").onclick = () => acc(async () => { await api.reintentar(AS.id); await cargar(); pintarFinal(true); });
    document.getElementById("as-cerrar2").onclick = cerrarAsistente; return;
  }
  if (!t.final) { f.innerHTML = `<div class="as-centro"><span class="spin grande"></span></div>`; return; }
  f.innerHTML = `<div class="as-centro ancho"><h1>Tu video esta listo</h1><p class="sub">Miralo entero. Si algo no es como lo imaginabas, pedilo con tus palabras: se rehace con este mismo contexto.</p>
    <div class="as-res"><div class="as-video"><video src="${furl(t.final)}?v=${encodeURIComponent(t.actualizado || "")}" controls playsinline autoplay></video></div>
    <div class="as-acc"><button class="b grande" id="as-ok">&#10003; Me gusta asi</button>
      <div class="as-q"><h3>Pedir un cambio</h3><textarea id="as-cambio" class="notas" rows="4" placeholder="Ej: en el segundo 12 se escucha un 'este', sacalo; la frase final mas grande; menos texto al principio"></textarea><button class="s" id="as-cambiar" style="margin-top:8px">Rehacer con este cambio</button></div>
      ${(t.opciones || {}).estilo18 ? `<button class="s" id="as-otro">Probar con otro estilo</button>` : S.plan && S.plan.versiones ? `<button class="s" id="as-vers">Sacar variaciones de este video</button>` : ""}
      ${tiene("pro") ? `<button class="s" id="as-panel">Ajustar yo en el panel de edicion</button>` : ""}
      <button class="s" id="as-carp">Ver en la carpeta</button></div></div></div>`;
  document.getElementById("as-ok").onclick = () => { aviso("Listo: esta en Videos editados."); cerrarAsistente(); };
  document.getElementById("as-cambiar").onclick = () => acc(async () => { const tx = document.getElementById("as-cambio").value.trim(); if (!tx) return aviso("Contanos que queres cambiar.", true); await api.pedirCambio(AS.id, tx); await cargar(); pintarFinal(true); });
  const v = document.getElementById("as-vers"); if (v) v.onclick = () => { const id = AS.id; cerrarAsistente(); if (puede("masVersiones")) elegirVersiones(id); else acc(async () => { if (!confirm(`Vas a armar ${S.plan.versiones} variaciones de este video. Tarda unos ${minVers(S.plan.versiones)} minutos. Seguir?`)) return; await api.masVersiones(id, S.plan.versiones); }); };
  const ot = document.getElementById("as-otro"); if (ot) ot.onclick = () => acc(async () => { const n = await api.otroEstilo(AS.id); await cargar(); await abrirAsistente(n); AS.paso = 2; pintarAs(); });
  const pn = document.getElementById("as-panel"); if (pn) pn.onclick = () => acc(() => api.abrirEditor(AS.id));
  document.getElementById("as-carp").onclick = () => api.abrir(t.final);
}

/* ---------- entrada: lista de Inicio simple (0.6) ----------
   Editar: cada video tiene "Empezar paso a paso" y una X roja; los clips de un mismo video van juntos como PAQUETE (un solo paso a paso).
   Sacar clips: un boton "Sacar clips"; los clips salen tal cual (horizontal si el video es horizontal) y pasan a Editar como paquete. */
(function () {
  const vistos = pintarRegistrados.vistos;
  const X = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  pintarRegistrados = function () {
    const caja = document.getElementById("reg-caja"); if (!caja) return;
    const ligarProg = () => caja.querySelectorAll("[data-desprog]").forEach((b) => (b.onclick = () => acc(async () => { await api.desprogramar(b.dataset.desprog); aviso("Programacion cancelada: volvio a En cola para editar."); await refrescar(true); })));
    const clips = pestIni === "clips", todosR = S.trabajos.filter((t) => t.estado === "registrado" && !t.pipeline && !t.oculto && !!t.modo_clips === clips), regs = todosR.filter((t) => !t.programado), progs = clips ? [] : todosR.filter((t) => t.programado);
    const progHtml = progs.length ? `<h2 style="margin:26px 0 12px">&#9790; Programados para esta noche (${progs.length})</h2><div class="cola">${progs.map((t) => `<div class="cola-it"><div class="cola-th"><img class="cola-mini" src="${furl(S.datos + "/trabajos/" + t.id + "/mini.jpg")}" onerror="this.style.visibility='hidden'"></div><div class="cola-nom">${esc(t.nombre)}</div><span class="pill noche-b">Edicion programada &middot; ${esc(t.programado)}</span><button class="s chico" data-desprog="${t.id}">Cancelar</button></div>`).join("")}</div><p class="sub" style="font-size:13px">Ya tienen todo lo que contestaste en el paso a paso: se editan solos a esa hora. Deja la compu prendida, enchufada y con EnClips abierto.</p>` : "";
    if (!regs.length) { caja.innerHTML = progHtml; ligarProg(); return; }
    const grupos = []; const vistosP = new Set();
    for (const t of regs) { if (!clips && t.de_clips) { if (vistosP.has(t.de_clips)) continue; vistosP.add(t.de_clips); grupos.push({ paq: t.de_clips, items: regs.filter((x) => x.de_clips === t.de_clips) }); } else grupos.push({ items: [t] }); }
    const mini = (t) => `<img class="cola-mini" src="${furl(S.datos + "/trabajos/" + t.id + "/mini.jpg")}" onerror="this.style.visibility='hidden'">`;
    caja.innerHTML = `<h2 style="margin:26px 0 12px">${clips ? "Para sacar clips" : "En cola para editar"} (${regs.length})</h2><div class="cola">${grupos.map((g, k) => {
      const t = g.items[0], paq = g.items.length > 1 || g.paq;
      const nombre = paq ? `Clips de ${esc(((S.trabajos.find((x) => x.id === g.paq) || {}).nombre || "tu video").replace(/\.\w+$/, ""))} (${g.items.length})` : esc(t.nombre);
      return `<div class="cola-it"><div class="cola-th">${g.items.slice(0, 4).map(mini).join("")}</div><div class="cola-nom">${nombre}</div>
        ${clips ? `<button class="b" data-sacar="${t.id}">&#9986; Sacar clips</button>` : `<button class="b" data-paso="${k}">&#9889; ${paq ? "Editar los " + g.items.length + " clips juntos, paso a paso" : "Empezar paso a paso"}${typeof costo === "function" ? costo(costoDe(g.items.map((x) => x.id))) : ""}</button>`}
        <button class="ico rojo cola-x" title="Sacar de la cola" data-x="${k}">${X}</button></div>`; }).join("")}</div>
      ${progHtml}${clips ? `<p class="sub" style="font-size:13px">EnClips busca los mejores momentos (1 clip cada 2 minutos, hasta 10) y los corta tal como estan. Despues aparecen en Editar como un paquete: los editas todos juntos con un solo paso a paso.</p>` : ""}`;
    ligarProg();
    caja.querySelectorAll("[data-paso]").forEach((b) => (b.onclick = () => { const g = grupos[+b.dataset.paso]; abrirAsistente(g.items[0].id, g.items.map((x) => x.id)); }));
    caja.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => acc(async () => { const g = grupos[+b.dataset.x]; if (g.items.length > 1 && !confirm(`Sacar los ${g.items.length} clips de la cola?`)) return; for (const x of g.items) { await api.quitarVideo(x.id); marcado.delete(x.id); } await refrescar(true); })));
    caja.querySelectorAll("[data-sacar]").forEach((b) => (b.onclick = () => acc(async () => { await api.editar([b.dataset.sacar], { estilo: "auto", salida: "9:16", versiones: 0, marcaId: op.marcaId || "principal", soloClips: true }); aviso("Sacando los clips. Cuando terminen aparecen en Editar como un paquete."); await cargar(); pintar(); })));
  };
  pintarRegistrados.vistos = vistos;
})();
