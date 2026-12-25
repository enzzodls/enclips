const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const furl = (p) => window.__archivo(p);
// Dos ediciones con el mismo codigo (dueno, 2026-12-10): EnClips x Business Boutique (web de siempre) y EnClips solo
// (enclips-app.vercel.app, se compra en Whop a 49 USD). La solo lleva publicidad de Business Boutique.
const SOLO = window.ENCLIPS_EDICION !== "bb"; // por defecto EnClips solo (49 USD); la web del programa pone "bb"
const LINK_COMPRA = "https://edicion.enzodelossantos.com/#planes", LINK_BB = "https://www.enzodelossantos.com/";
const PROMO_BB = () => SOLO ? `<div class="tarjeta promo-bb" style="display:flex;gap:14px;align-items:center;border:1px solid #8644F4"><img src="bb.svg" style="width:40px"><div style="flex:1"><h3>Business Boutique</h3><p class="sub" style="margin:4px 0 0">Aprende el metodo completo para crecer tu marca personal solo con IA. EnClips viene incluido.</p></div><a class="btn" href="${LINK_BB}" target="_blank" rel="noopener">Conocer</a></div>` : "";
let S = null, vista = "inicio", fase = "cargar", pasoTut = 0, hashInicio = "", hashVista = "";
const FUENTES = ["Inter", "DM Sans", "Space Grotesk", "Montserrat", "Poppins", "Playfair Display", "Lora", "DM Serif Display", "Anton", "Oswald", "Raleway", "Archivo"];
const PASOS = ["Tu cuenta", "Que necesitas", "Instalar", "Conectar con Claude", "Probando tu compu", "Tu marca", "Donde van tus videos", "Conecta tus redes", "Tu primer video"];
const ULT = PASOS.length - 1;
const MENU = [["#", "Editar"], ["inicio", "Editar videos"], ["carruseles", "Carruseles"], ["marca", "Mi marca"], ["redes", "Redes"],
  ["#", "Ajustes"], ["perfil", "Mi perfil"], ["cuentas", "Mis cuentas"], ["compu", "Mi compu"], ["claude", "Claude"], ["plan", "Mi cuenta"], ["tutorial", "Tutorial"], ["tour", "Tour de la app"], ["#", "Ayuda"], ["soporte-mail", "Soporte por mail"], ["soporte", "Soporte por WhatsApp"], ["opiniones", "Ideas y opiniones"]];
// 1.0: iconos de la barra lateral (trazos de Lucide, licencia MIT), como los simbolos de una app de Mac
const ICO_P = { redes: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>', inicio: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/>', carruseles: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>', marca: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', cuentas: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>', compu: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>', claude: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>', plan: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  tutorial: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>', tour: '<polygon points="12 2 15 9 22 9 16.5 13.5 18.5 21 12 16.5 5.5 21 7.5 13.5 2 9 9 9"/>', reiniciar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', "soporte-mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>', soporte: '<path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z"/>', opiniones: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>' };
const icoMenu = (id) => ICO_P[id] ? `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO_P[id]}</svg>` : "";
const op = { estilo: "auto", salida: "9:16", versiones: 3, marcaId: "principal", musica: "auto" }; // eleccion del asistente
const marcado = new Set(); // videos tildados para editar

function aviso(t, mal) { const a = $("#aviso"); a.textContent = t; a.className = mal ? "mal" : ""; clearTimeout(aviso.t);
  if (mal && typeof solucionarError === "function" && /error|fall|no pude|no se pudo|traceback|exception|not found|denied/i.test(t)) { const bt = document.createElement("button"); bt.className = "s chico"; bt.style.cssText = "margin-left:10px;pointer-events:auto"; bt.textContent = "Solucionar error"; bt.onclick = () => { a.classList.add("oculto"); solucionarError(t); }; a.appendChild(bt); a.style.pointerEvents = "auto"; }
  aviso.t = setTimeout(() => a.classList.add("oculto"), mal ? 15000 : 6000); }
const limpiarErr = (m) => String(m).replace(/^Error invoking remote method '[^']+': Error: /, "");
// 1.0: todo boton responde al instante. Si la accion tarda mas de 120 ms, el boton que se toco muestra que esta trabajando
// y no se puede volver a tocar (antes parecia que la app no habia escuchado el clic).
let ULT_BOTON = null, ULT_BOTON_T = 0;
document.addEventListener("pointerdown", (e) => { const b = e.target.closest && e.target.closest("button,.item,a.b"); if (b) { ULT_BOTON = b; ULT_BOTON_T = performance.now(); } }, true);
// 1.0: las tarjetas de video se ven limpias (sin la barra del reproductor); los controles aparecen al pasar el mouse,
// y un clic sobre el video lo reproduce o lo pausa, como en Fotos de Apple
document.addEventListener("mouseover", (e) => { const v = e.target.closest && e.target.closest("video.vt"); if (v && !v.controls) v.controls = true; });
document.addEventListener("mouseout", (e) => { const v = e.target.closest && e.target.closest("video.vt"); if (v && v.paused && !v.contains(e.relatedTarget)) v.controls = false; });
async function acc(fn) {
  const b = ULT_BOTON && performance.now() - ULT_BOTON_T < 600 ? ULT_BOTON : null; ULT_BOTON = null;
  if (b && b.classList.contains("ocupado")) return;
  const t = b && setTimeout(() => { b.classList.add("ocupado"); b.setAttribute("aria-busy", "true"); }, 120);
  document.documentElement.classList.add("trabajando");
  try { return await fn(); } catch (e) { aviso(limpiarErr(e.message), true); }
  finally { if (t) clearTimeout(t); if (b) { b.classList.remove("ocupado"); b.removeAttribute("aria-busy"); } document.documentElement.classList.remove("trabajando"); }
}
// Cola de links (1.0): pegas un link, se encola y podes pegar el siguiente sin esperar la descarga
const COLA_LINKS = []; let colaCorriendo = false;
function pintarColaLinks() { let el = document.getElementById("cola-links"); if (!el) { el = document.createElement("div"); el.id = "cola-links"; el.style.cssText = "position:fixed;left:20px;bottom:20px;z-index:50;max-width:340px;background:var(--tarjeta,#1b1b22);border:1px solid rgba(127,127,127,.25);border-radius:12px;padding:10px 14px;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.25)"; document.body.appendChild(el); }
  if (!COLA_LINKS.length) { el.remove(); return; } el.innerHTML = COLA_LINKS.map((j, i) => `<div style="display:flex;gap:8px;align-items:center;margin:3px 0">${i === 0 && colaCorriendo ? '<span class="spin"></span>' : "<span>&#8987;</span>"}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i === 0 && colaCorriendo ? "Bajando" : "En cola"} &middot; ${esc(j.etq)}</span></div>`).join(""); }
function encolarLink(etq, fn, listo) { COLA_LINKS.push({ etq, fn, listo }); pintarColaLinks(); if (COLA_LINKS.length > 1 || colaCorriendo) aviso("En cola: podes seguir pegando links."); correrCola(); }
async function correrCola() { if (colaCorriendo) return; colaCorriendo = true;
  while (COLA_LINKS.length) { const j = COLA_LINKS[0]; pintarColaLinks(); try { const r = await j.fn(); if (j.listo) await j.listo(r); } catch (e) { aviso(limpiarErr(e.message) + " (" + j.etq + ")", true); } COLA_LINKS.shift(); }
  colaCorriendo = false; pintarColaLinks(); }
async function cargar() { S = await api.estado(); emojisApple(); }
// Emojis de Apple en toda la app: cada emoji de texto se reemplaza por su imagen
let MAPA_EMOJI = null;
const RE_EMOJI = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|\p{Regional_Indicator}{2})/gu;
// solo se toca un texto si tiene al menos un emoji con imagen: si no, reemplazarlo por el mismo texto disparaba el observador sin fin y congelaba la app (0.4.5)
const imgEmoji = (p) => MAPA_EMOJI[p] || MAPA_EMOJI[p.replace(/️/g, "")];
const RE_RAPIDO = /[←-⯿〰〽㊗㊙\uD83C-\uD83E]/; // filtro barato: la mayoria de los textos no tienen emojis
function tieneEmojiConImagen(t) { t = String(t || ""); if (!RE_RAPIDO.test(t)) return false; const m = t.match(RE_EMOJI); return !!(m && m.some(imgEmoji)); }
function cambiarEmojis(raiz) {
  if (!MAPA_EMOJI || !S.emojiDir) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/.test(n.parentNode.nodeName)) || !tieneEmojiConImagen(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodos = []; while (w.nextNode()) nodos.push(w.currentNode);
  for (const n of nodos) {
    RE_EMOJI.lastIndex = 0; const frag = document.createDocumentFragment();
    for (const p of n.nodeValue.split(RE_EMOJI)) { const f = MAPA_EMOJI[p] || MAPA_EMOJI[p.replace(/\uFE0F/g, "")]; if (f) { const im = document.createElement("img"); im.src = S.emojiDir + "/" + f; im.alt = p; im.className = "emo"; frag.appendChild(im); } else if (p) frag.appendChild(document.createTextNode(p)); }
    n.parentNode.replaceChild(frag, n);
  }
}
function emojisApple() {
  if (MAPA_EMOJI || !S.emojiDir) return;
  fetch(S.emojiDir + "/mapa.json").then((r) => r.json()).then((m) => { MAPA_EMOJI = m; cambiarEmojis(document.body); new MutationObserver((ms) => ms.forEach((x) => x.addedNodes.forEach((n) => { if (n.nodeType === 1) cambiarEmojis(n); else if (n.nodeType === 3 && n.parentNode) cambiarEmojis(n.parentNode); }))).observe(document.body, { childList: true, subtree: true }); }).catch(() => {});
}
const claudeOk = () => S.agente && S.agente.instalado && S.agente.logueado;

function menu() {
  const sb = document.getElementById("saldo"); if (sb) sb.className = "oculto";
  const ag = S.plan && S.plan.cuentas > 1;
  // prueba gratis: Inicio, Estilos, Ajustes y Ayuda abiertos; el resto se ve con candado y el plan que lo abre
  const SOLO_GRATIS = new Set(["inicio", "estilos", "perfil", "compu", "claude", "plan", "tutorial", "reiniciar", "soporte", "soporte-mail"]);
  const gratis = S.plan && S.plan.gratis;
  const P = S.plan || {};
  const minDe = (id, k) => {
    if (k === "ideas" && !puede("ideas")) return "pro";
    // soporte por WhatsApp: solo plan Pro. Los demas: la IA de EnClips o soporte por mail
    if (id === "soporte" && !puede("whatsapp")) return "pro";
    if (/metricas$/.test(id) && !puede("metricas")) return "pro";
    if ((/publicar$/.test(id) || id === "cuentas") && !puede("redes")) return "inicial";
    if (gratis && !SOLO_GRATIS.has(id)) return "inicial";
    return null;
  };
  { const L = $("#lateral"); if (localStorage.getItem("lateralCompacto") === "1") L.classList.add("compacto"); let bt = $("#plegar"); if (!bt) { bt = document.createElement("button"); bt.id = "plegar"; L.prepend(bt); bt.onclick = () => { const c = L.classList.toggle("compacto"); localStorage.setItem("lateralCompacto", c ? "1" : "0"); bt.innerHTML = c ? "&raquo;" : "&laquo;"; bt.title = c ? "Expandir menu" : "Comprimir menu"; }; } const c = L.classList.contains("compacto"); bt.innerHTML = c ? "&raquo;" : "&laquo;"; bt.title = c ? "Expandir menu" : "Comprimir menu"; }
  $("#menu").innerHTML = MENU.map(([id, n, k]) => { if (id === "#") return `<div class="menu-t">${n}</div>`;
    const min = minDe(id, k);
    return `<button class="item ${vista === id ? "activo" : ""} ${min ? "bloq" : ""}" ${min ? `data-mejorar="${min}" data-que="${esc(n)}"` : ""} data-v="${id}" title="${esc(n)}">${icoMenu(id)}<span class="item-n">${n}</span>${min ? `<span class="etq-plan">${CORONA}${nomPlan(min)}</span>` : ""}</button>`; }).join("");
  $("#menu").querySelectorAll("button").forEach((b) => (b.onclick = () => ir(b.dataset.v)));
  $("#pie-plan").innerHTML = (S.plan && !S.plan.gratis ? `<b>EnClips</b> activo<br>Todas las funciones` : "Entra con tu mail para activar EnClips") + `<br><span class="punto-estado ${claudeOk() ? "on" : ""}"></span>Claude ${claudeOk() ? "conectado" : "sin conectar"}`;
}
function ayudaWhatsApp() { const txt = `Hola! Soy cliente de EnClips y necesito ayuda.
Plan: ${S.plan ? S.plan.nombre : "sin licencia"}
Mi consulta: `; api.abrirLink(`https://api.whatsapp.com/send?phone=${SOPORTE_WA}&text=${encodeURIComponent(txt)}`); }
function ir(v) { if (v === "reiniciar") return acc(async () => { if (confirm("EnClips se va a cerrar del todo y abrir de nuevo. Si hay videos editandose, se cortan. Seguir?")) await api.reiniciar(); }); if (v === "soporte" || v === "ayuda") { if (puede("whatsapp")) return ayudaWhatsApp(); v = "soporte-mail"; } if (v === "tutorial") return abrirTutorial(0); vista = v; hashInicio = ""; hashVista = ""; if (v === "inicio") fase = "cargar"; menu(); pintar(); const c = $("#contenido"); c.classList.remove("entra"); void c.offsetWidth; c.classList.add("entra"); c.scrollTop = 0; }
function pintar() { if (S.plan && S.plan.gratis && !["inicio", "estilos", "perfil", "cuentas", "compu", "claude", "plan", "tutorial", "soporte", "soporte-mail"].includes(vista)) vista = "inicio"; const f = { inicio, videos: vVideos, estilos, marca: vMarca, redes: (c) => vRedes(c), carruseles: (c) => vCarruseles(c), "ig-ideas": (c) => ideas(c, "instagram"), "yt-ideas": (c) => ideas(c, "youtube"), "ig-publicar": (c) => vPublicar(c, "instagram"), "yt-publicar": (c) => vPublicar(c, "youtube"), publicar: (c) => vPublicar(c, "todas"), "ig-metricas": (c) => vMetricas(c, "instagram"), "yt-metricas": (c) => vMetricas(c, "youtube"), panel: vPanel, cuentas: vCuentas, compu: vCompu, perfil: vPerfil, soporte: vSoporte, "soporte-mail": vSoporte, opiniones: vOpiniones, claude: vClaude, plan: vPlan }[vista] || inicio; $("#contenido").innerHTML = ""; f($("#contenido")); }

/* ---------- MEJORAR DE PLAN: funciones de otro plan se ven con corona ---------- */
const ORDEN_PLANES = ["gratis", "inicial", "creador", "pro"];
const MINIMO = { clips: "creador", horizontal: "creador", redes: "creador", masVersiones: "creador", titulos: "creador", metricas: "pro", editor: "pro", ideas: "pro", guion: "pro", portada: "pro", whatsapp: "pro" };
const nivelPlan = () => ORDEN_PLANES.indexOf(S.plan && (S.plan.id === "agencia" ? "pro" : S.plan.id));
const puede = (f) => !!S.plan && (MINIMO[f] ? !S.plan.gratis : !!S.plan[f]); // todo plan pago tiene todas las funciones
const tiene = (min) => !!S.plan && !S.plan.gratis;
const nomPlan = (id) => SOLO && id === "miembro" ? "EnClips" : (S.planes && S.planes[id] ? S.planes[id].nombre : id);
const MONEDA = '<svg class="moneda" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px;margin-left:6px"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/></svg>';
const costo = () => "";
function costoDe() { return 0; }
const CORONA = '<svg class="corona" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/></svg>';
const bloqBtn = (texto, min, que, cls = "s") => `<button class="${cls} premium" data-mejorar="${min}" data-que="${esc(que || texto)}">${CORONA}${texto}<span class="etq-plan">${nomPlan(min)}</span></button>`;
const TODO_ENCLIPS = ["Todas las funciones de EnClips", "Sin creditos ni limites de uso", "Variaciones sin limite", "Cambios y reintentos gratis", "Tu marca: Instagram, TikTok y YouTube", "Sin marca de agua"];
const GANA = { inicial: TODO_ENCLIPS, creador: TODO_ENCLIPS, pro: TODO_ENCLIPS, miembro: TODO_ENCLIPS, solo: TODO_ENCLIPS };
function mejorar(min, que) {
  const p = S.planes && S.planes[min]; let m = $("#modal-mejorar");
  if (!m) { m = document.createElement("div"); m.id = "modal-mejorar"; document.body.appendChild(m); }
  m.innerHTML = `<div class="mm-fondo"></div><div class="mm-caja"><div class="mm-corona">${CORONA}</div><h2>${esc(que)} es parte de EnClips</h2><p class="sub">Activa EnClips${SOLO ? " con un pago unico" : ""} y desbloqueas:</p><ul class="mm-lista">${(GANA[min] || []).map((x) => `<li>${x}</li>`).join("")}</ul><div class="fila" style="justify-content:center"><button class="s" id="mm-no">Ahora no</button><button class="b" id="mm-si">Pasarme a ${nomPlan(min)}</button></div></div>`;
  m.className = "abierto";
  m.querySelector("#mm-no").onclick = m.querySelector(".mm-fondo").onclick = () => (m.className = "");
  m.querySelector("#mm-si").onclick = () => { m.className = ""; window.open(SOLO ? LINK_COMPRA : LINK_BB, "_blank", "noopener"); };
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-mejorar]"); if (!b) return; e.preventDefault(); e.stopPropagation(); mejorar(b.dataset.mejorar, b.dataset.que); }, true);

/* ---------- INICIO: asistente ---------- */
const ETAPAS = [["cortes", "Cortar muletillas"], ["preparar", "Escuchar"], ["plan", "Plan con Claude"], ["armar", "Armar video"], ["versiones", "Versiones"]];
const trabajando = (t) => ["cola", "trabajando"].includes(t.pipeline);
function nombreEstilo(id) { const n18 = (S.estilos18 || []).find((x) => x.id === id); if (n18) return n18.nombre; for (const e of S.estilos) { const v = e.variantes.find((x) => x.id === id); if (v) return e.serie ? `${e.nombre} (${v.nombre})` : e.nombre; } return id; }
function miniTrabajo(t) { return `<div class="th th-vacia" style="background-image:url('${furl(S.datos + "/trabajos/" + t.id + "/mini.jpg")}')"></div>`; }
const versAbiertas = new Set();
const fileUrl = (p) => window.__archivo(p);
function panelVersiones(t) {
  if (!versAbiertas.has(t.id) || !(t.vers || []).length) return "";
  return `<div class="vers-panel"><div class="vers-cab"><b>Variaciones de este video</b><span class="sub" style="font-size:12.5px">Cada una se publica, se cambia o se abre en el panel por separado.</span></div><div class="vers-grid">${t.vers.map((v) => {
    const h = v.hijo, ocupado = h && ["cola", "trabajando"].includes(h.pipeline), arch = (h && h.final) || v.archivo, k = t.id + "~" + v.numero;
    return `<div class="vers-tarj"><video src="${fileUrl(arch)}#t=1" preload="metadata" muted playsinline class="vt"></video><div class="vers-cuerpo"><div class="cab"><b>Variacion ${v.numero}</b><span class="pill">${esc(nombreEstilo(v.estilo))}</span></div>
    ${ocupado ? `<div class="sub" style="margin:6px 0"><span class="spin"></span>${esc(h.mensaje || "Rehaciendo con tu cambio...")}</div><div class="barra"><i style="width:${h.progreso || 5}%"></i></div>` : `<div class="vers-btns">
      ${puede("redes") ? `<button class="s chico" data-a="vPublicar" data-p="${esc(arch)}" data-sal="${t.salida}">Publicar</button>` : bloqBtn("Publicar", "inicial", "Publicar en tus redes", "s chico")}
      <button class="s chico" data-a="vCambio" data-k="${k}">Pedir un cambio</button>
      ${puede("editor") ? `<button class="s chico" data-a="vEditor" data-id="${t.id}" data-p="${esc(v.archivo)}">Panel de edicion</button>` : true ? bloqBtn("Panel de edicion", "pro", "El panel de edicion", "s chico") : ""}
      <button class="ico" title="Ver en la carpeta" data-a="abrir" data-p="${esc(arch)}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></button></div>
    <div class="caja-cambio oculto" id="vc-${k}"><textarea class="notas" rows="2" placeholder="Que le cambiamos a esta variacion?"></textarea><div class="fila" style="margin-top:8px"><button class="b chico" data-a="vCambioOk" data-id="${t.id}" data-p="${esc(v.archivo)}" data-k="${k}">Rehacer esta variacion</button></div></div>`}</div></div>`;
  }).join("")}</div></div>`;
}
/* ---------- ELEGIR VERSIONES: cuantas y con que estilos (o automatico) ---------- */
function elegirVersiones(id) {
  const t = S.trabajos.find((x) => x.id === id); if (!t) return;
  const fmt = t.salida === "16:9" ? "h" : "v", ok = new Set(S.permitidos || []);
  const usados = new Set([t.estilo_elegido || t.estilo_final, ...(t.vers || []).map((v) => v.estilo)]);
  const libres = []; for (const e of S.estilos) if (!e.obligatorio) for (const v of e.variantes) if ((!v.formato || v.formato === fmt) && ok.has(v.id) && !usados.has(v.id)) libres.push({ e, v });
  let modo = "auto", cant = Math.min(5, libres.length); const sel = new Set();
  let m = $("#modal-vers"); if (!m) { m = document.createElement("div"); m.id = "modal-vers"; document.body.appendChild(m); }
  const pintarM = () => {
    m.innerHTML = `<div class="mm-fondo"></div><div class="mv-caja"><div class="cab"><h2 style="margin:0">Hacer mas variaciones</h2><button class="lb-x" id="mv-x" title="Cerrar">&times;</button></div>
    <p class="sub" style="margin:4px 0 14px">Ya tenes ${usados.size} (el principal y ${usados.size - 1} variaciones). Quedan ${libres.length} estilos sin usar en este video. Las que ya tenes no se tocan.</p>
    <div class="chips" style="margin-bottom:14px"><button class="chip ${modo === "auto" ? "act" : ""}" data-modo="auto">Elegilas vos automaticamente</button><button class="chip ${modo === "yo" ? "act" : ""}" data-modo="yo">Las elijo yo</button></div>
    ${modo === "auto" ? `<label class="mv-cant">Cuantas variaciones?<span class="fila" style="gap:8px;flex-wrap:nowrap"><button class="s chico" data-d="-1">-</button><input id="mv-n" type="number" min="1" max="${libres.length}" value="${cant}"><button class="s chico" data-d="1">+</button>${[5, 10, 20].filter((x) => x < libres.length).map((x) => `<button class="chip" data-q="${x}">${x}</button>`).join("")}<button class="chip" data-q="${libres.length}">Todas (${libres.length})</button></span></label>
      <p class="sub" style="font-size:12.5px">EnClips elige los estilos que mejor le van a este video, sin repetir.</p>`
    : `<div class="fila" style="margin:-4px 0 10px;justify-content:space-between"><span class="sub">${sel.size} elegida${sel.size === 1 ? "" : "s"}</span><span class="fila" style="gap:6px"><button class="s chico" id="mv-todas">Elegir todas</button><button class="s chico" id="mv-ning">Ninguna</button></span></div>
      <div class="mv-grid ${fmt}">${libres.map(({ e, v }) => `<button class="mv-est ${sel.has(v.id) ? "sel" : ""}" data-est="${v.id}"><img src="estilos/${v.img}" loading="lazy"><span class="est-check">&#10003;</span>${e.viral ? '<span class="pill viral-tag">VIRAL</span>' : ""}<b>${esc(nombreEstilo(v.id))}</b></button>`).join("")}</div>`}
    <div class="fila" style="justify-content:space-between;margin-top:16px"><span class="sub" style="font-size:12.5px">Tarda unos ${minVers(modo === "auto" ? cant : sel.size)} minutos con tu compu ocupada.</span><button class="b" id="mv-ok" ${(modo === "auto" ? cant : sel.size) ? "" : "disabled"}>Hacer ${modo === "auto" ? cant : sel.size} version${(modo === "auto" ? cant : sel.size) === 1 ? "" : "es"}</button></div></div>`;
    m.className = "abierto";
    const cerrar = () => (m.className = ""); m.querySelector("#mv-x").onclick = m.querySelector(".mm-fondo").onclick = cerrar;
    m.querySelectorAll("[data-modo]").forEach((b) => (b.onclick = () => { modo = b.dataset.modo; pintarM(); }));
    const fijar = (n) => { cant = Math.max(1, Math.min(libres.length, n || 1)); pintarM(); };
    m.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => fijar(cant + +b.dataset.d)));
    m.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => fijar(+b.dataset.q)));
    const n = m.querySelector("#mv-n"); if (n) n.onchange = () => fijar(+n.value);
    m.querySelectorAll("[data-est]").forEach((b) => (b.onclick = () => { const k = b.dataset.est; sel.has(k) ? sel.delete(k) : sel.add(k); pintarM(); }));
    const td = m.querySelector("#mv-todas"); if (td) td.onclick = () => { libres.forEach(({ v }) => sel.add(v.id)); pintarM(); };
    const ng = m.querySelector("#mv-ning"); if (ng) ng.onclick = () => { sel.clear(); pintarM(); };
    m.querySelector("#mv-ok").onclick = () => acc(async () => { const n2 = modo === "auto" ? cant : sel.size; if (!n2) return;
      await api.masVersiones(id, n2, true, modo === "yo" ? [...sel] : null); cerrar(); versAbiertas.add(id); aviso(`Armando ${n2} version${n2 === 1 ? "" : "es"} nueva${n2 === 1 ? "" : "s"}...`); await cargar(); pintar(); });
  };
  if (!libres.length) return aviso("Ya hiciste una variacion con cada estilo de tu plan para este video.", true);
  pintarM();
}
const PROC = new Set();
document.addEventListener("toggle", (e) => { const d = e.target; if (d && d.dataset && d.dataset.proc) { if (d.open) PROC.add(d.dataset.proc); else PROC.delete(d.dataset.proc); } }, true);
const mmssT = (x) => { x = Math.max(0, +x || 0); return Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0"); };
function procesoHTML(t) {
  const rz = t.razonamiento || [], vv = t.vivo || []; if (!rz.length && !vv.length) return "";
  const ideas = rz.length ? `<div class="proc-tit">Como lo penso, momento por momento</div><div class="linea-t">${rz.map((r) => `<div class="lt"><span class="lt-at">${mmssT(r.at)}</span><div><b>${esc(r.idea)}</b><div class="sub">${esc(r.por_que)}</div></div></div>`).join("")}</div>` : "";
  const pasos = vv.length ? `<div class="proc-tit">Lo que fue haciendo</div>${vv.map((v) => `<div class="lt-p">${esc(v.t)}</div>`).join("")}` : "";
  return `<details class="proceso" data-proc="${t.id}" ${PROC.has(t.id) ? "open" : ""}><summary>Mostrar detalle</summary>${ideas}${pasos}</details>`;
}
// revision automatica del video terminado (pausas, volumen, negro, congelado, b-roll, cara)
function chequeoHTML(t) { const c = t.chequeo; if (!c || !(c.items || []).length) return ""; const mal = c.items.filter((i) => !i.ok).length;
  return `<details class="chq"><summary>${mal ? `&#9888; Revision automatica: ${mal} cosa${mal > 1 ? "s" : ""} para mirar` : "&#10003; Revision automatica: todo bien"}</summary>${c.items.map((i) => `<div class="chq-it ${i.ok ? "ok" : "mal"}"><b>${i.ok ? "&#10003;" : "&#9888;"} ${esc(i.nombre)}</b> <span>${esc(i.detalle)}</span></div>`).join("")}</details>`; }
// 0.17.0: las 3 mejores escenas del video, para elegir la portada (se le pone al archivo)
function portadasHTML(t) { const p = t.portadas || []; if (!p.length || !t.final) return "";
  return `<div class="portadas" style="margin:2px 0 12px"><div class="sub" style="margin:0 0 6px;font-size:13px"><b>Portada:</b> elegi una de las 3 mejores escenas</div><div class="fila" style="gap:8px;flex-wrap:nowrap">${p.map((x) => { const el = t.portada_elegida === x.n, src = furl(S.datos + "/trabajos/" + t.id + "/portadas/portada-" + x.n + ".jpg") + "?v=" + (t.portadas_v || 0);
    return `<button class="ico" data-a="portada" data-id="${t.id}" data-n="${x.n}" title="Usar esta escena de portada" style="flex:0 1 96px;padding:0;height:auto;width:auto;display:block;border-radius:10px;overflow:hidden;border:3px solid ${el ? "#2BB673" : "transparent"}"><img src="${src}" style="width:100%;display:block;aspect-ratio:9/16;object-fit:cover" onerror="this.parentNode.style.display='none'"><span style="display:block;font-size:11.5px;padding:3px 0">${el ? "&#10003; Portada" : "Usar"}</span></button>`; }).join("")}</div></div>`; }
function tarjetaTrabajo(t) {
  const th = miniTrabajo(t);
  if (t.pipeline === "cola" || t.pipeline === "trabajando") {
    const idx = Math.max(0, ETAPAS.findIndex(([k]) => k === t.etapa)), pct = t.pipeline === "cola" ? 0 : (t.progreso || 5);
    const vivo = (t.vivo || []).slice(-3).map((v) => `<div class="vivo">${esc(v.t)}</div>`).join("");
    return `<div class="tarjeta trab"><div class="fila" style="flex-wrap:nowrap">${th}<div style="flex:1;min-width:0"><div class="cab"><h3>${esc(t.nombre)}</h3><span class="pill">${t.espera_hasta ? "En espera" : t.pipeline === "cola" ? "En cola" : ETAPAS[idx][1]}</span></div>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <div class="etapas">${ETAPAS.map(([, n], i) => `<span class="${t.pipeline === "trabajando" && i < idx ? "h" : t.pipeline === "trabajando" && i === idx ? "c" : ""}">${n}</span>`).join("")}</div>
      <div>${t.espera_hasta ? "&#9208; " : '<span class="spin"></span>'}${esc(t.mensaje)}</div>${t.espera_hasta ? "" : vivo}${procesoHTML(t)}<div class="fila" style="margin-top:10px">${t.espera_hasta ? `<button class="s chico" data-a="probar-ahora" data-id="${t.id}">Seguir ahora</button>` : t.pipeline === "cola" && !/lugar 1\)/.test(t.mensaje || "") ? `<button class="s chico" data-a="adelantar" data-id="${t.id}">&#9650; Que sea el siguiente</button>` : ""}<button class="s chico parar" data-a="parar" data-id="${t.id}">&#9632; Parar</button></div></div></div></div>`;
  }
  if (t.pipeline === "error" || t.estado === "error") return `<div class="tarjeta trab"><div class="fila" style="flex-wrap:nowrap">${th}<div style="flex:1;min-width:0"><div class="cab"><h3>${esc(t.nombre)}</h3><span class="fila" style="gap:6px;flex-wrap:nowrap"><span class="pill mal">No salio</span><button class="ico rojo" title="Eliminar" data-a="eliminar" data-id="${t.id}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button></span></div><div class="sub" style="margin:6px 0">${esc(t.mensaje || t.error)}</div><div class="fila"><button class="b chico" data-a="reint" data-id="${t.id}">Reintentar</button><button class="s chico" data-a="solucionar" data-id="${t.id}">Solucionar error</button></div></div></div></div>`;
  if (t.pipeline === "listo" || t.estado === "terminado") return `<div class="tarjeta trab"><div class="fila" style="flex-wrap:nowrap">${th}<div style="flex:1;min-width:0"><div class="cab"><h3>${esc(t.nombre)}</h3><span class="fila" style="gap:6px;flex-wrap:nowrap"><span class="pill ok">Listo</span><button class="ico" title="${t.archivado ? "Desarchivar" : "Archivar"}" data-a="archivar" data-id="${t.id}">${t.archivado ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>` : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/></svg>`}</button><button class="ico rojo" title="Eliminar" data-a="eliminar" data-id="${t.id}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button></span></div>
    <div class="sub" style="margin:4px 0 10px">Estilo ${esc(nombreEstilo(t.estilo_elegido || t.estilo_final))}${t.plan_basico ? " &middot; armado con plan basico (EnClips no respondio)" : ""}${t.cantidad_versiones ? ` &middot; ${t.cantidad_versiones} versiones` : ""}</div>${procesoHTML(t)}${chequeoHTML(t)}${portadasHTML(t)}
    <div class="fila"><button class="b" data-a="abrir" data-p="${esc(t.final || t.carpeta_versiones || "")}">Ver en Videos editados</button>
    ${(t.vers || []).length ? `<button class="s" data-a="verVers" data-id="${t.id}">${versAbiertas.has(t.id) ? "Ocultar variaciones &#9650;" : "Ver variaciones (" + t.vers.length + ") &#9660;"}</button>` : ""}
    ${S.plan.versiones && !puede("masVersiones") ? (t.carpeta_versiones ? bloqBtn("Hacer mas variaciones", "inicial", "Hacer mas variaciones") : `<button class="b" data-a="versiones" data-id="${t.id}">+ Hacer ${S.plan.versiones} variaciones</button>`) : S.plan.versiones ? `<button class="b" data-a="elegirVers" data-id="${t.id}">+ ${t.carpeta_versiones ? "Hacer mas variaciones" : "Hacer variaciones"}</button>` : bloqBtn("Hacer variaciones", "inicial", "Las variaciones para probar")}
    ${t.final ? (tiene("pro") ? `<button class="b" data-a="editor" data-id="${t.id}">Abrir en el panel de edicion</button>` : true ? bloqBtn("Panel de edicion", "pro", "El panel de edicion") : "") : ""}
    ${!tiene("pro") ? bloqBtn("Portada con IA", "pro", "La portada con IA") : ""}
    <button class="s" data-a="cambio" data-id="${t.id}">Pedir un cambio</button>
    ${puede("redes") ? `<button class="s" data-a="publicar" data-id="${t.id}">Publicar</button>` : bloqBtn("Publicar", "inicial", "Publicar en tus redes")}</div><div class="caja-cambio oculto" id="cc-${t.id}"><textarea class="notas" rows="2" placeholder="Ej: saca el texto del segundo 5, cambia 'meta' por 'objetivo', el principio mas corto..."></textarea><div class="fila" style="margin-top:8px"><button class="b chico" data-a="cambioOk" data-id="${t.id}">Rehacer con este cambio</button>${tiene("pro") ? '<span class="sub" style="font-size:12.5px">Tip: para algo chico es mas rapido el panel de edicion.</span>' : '<span class="sub" style="font-size:12.5px">La IA rehace el video (unos minutos). Con Pro lo cambias vos al instante en el panel de edicion.</span>'}</div></div>${t.notas ? `<div class="sub" style="margin:8px 0 0;font-size:13px">Tus notas: ${esc(t.notas)}</div>` : ""}${t.aviso_versiones ? `<div class="sub" style="margin:8px 0 0">${esc(t.aviso_versiones)}</div>` : ""}</div></div>${panelVersiones(t)}</div>`;
  return "";
}
// reproductor (0.8.4): ver cualquier video o clip antes de editarlo
function verVideoModal(ruta, titulo) {
  const m = document.createElement("div"); m.className = "vmodal";
  m.innerHTML = `<div class="vmodal-in"><div class="vmodal-cab"><b>${esc(titulo || "")}</b><button class="s chico" data-x>Cerrar</button></div><video src="${fileUrl(ruta)}" controls autoplay playsinline></video></div>`;
  const cerrar = () => { const v = m.querySelector("video"); try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} m.remove(); document.removeEventListener("keydown", esc_); };
  const esc_ = (e) => { if (e.key === "Escape") cerrar(); };
  m.onclick = (e) => { if (e.target === m || e.target.closest("[data-x]")) cerrar(); }; document.addEventListener("keydown", esc_); document.body.appendChild(m);
}
// puntaje de viralidad de cada clip (0-100): gancho, valor, emocion y cierre de 0 a 25
const viralBadge = (t) => { if (t.puntaje_viral == null) return ""; const v = t.puntaje_viral, p = t.viral_partes || {}, col = v >= 80 ? "#30D158" : v >= 60 ? "#FFD60A" : "#FF9F0A";
  return ` <span class="viral" style="--c:${col}" title="${esc((t.viral_motivo ? t.viral_motivo + " | " : "") + `Gancho ${p.gancho ?? "-"}/25 · Valor ${p.valor ?? "-"}/25 · Emocion ${p.emocion ?? "-"}/25 · Cierre ${p.cierre ?? "-"}/25`)}">&#128293; ${v}<small>/100</small>${t.ranking_clip ? ` <i>#${t.ranking_clip}</i>` : ""}</span>${votoClip(t)}`; };
// me gusta / no me gusta de cada clip: EnClips aprende y ajusta el puntaje de los proximos
const votoClip = (t) => `<span class="voto-clip" title="${esc(t.revision_clip ? "Revision: " + t.revision_clip : "Contale a EnClips si te gusto este clip")}"><button class="s chico ${t.voto_usuario === 1 ? "on" : ""}" data-voto="${t.id}" data-v="like" title="Me gusta: EnClips busca mas como este">&#128077;</button><button class="s chico ${t.voto_usuario === -1 ? "on" : ""}" data-voto="${t.id}" data-v="nolike" title="No me gusta: EnClips busca menos como este">&#128078;</button></span>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-voto],[data-reciclar]"); if (!b) return; e.preventDefault(); e.stopPropagation();
  if (b.dataset.voto) return acc(async () => { const t = S.trabajos.find((x) => x.id === b.dataset.voto) || {}; const v = (b.dataset.v === "like" ? 1 : -1) === t.voto_usuario ? null : b.dataset.v; const r = await api.clipVoto(b.dataset.voto, v); t.voto_usuario = v ? (v === "like" ? 1 : -1) : null; aviso(r && r.activo ? `Anotado. EnClips ya aprendio de ${r.votos} clips tuyos.` : `Anotado. Con ${Math.max(0, 3 - ((r && r.votos) || 0))} votos mas EnClips empieza a ajustar el puntaje.`); pintar(); });
  acc(async () => { const ok = await api.reciclar(b.dataset.reciclar); aviso(ok ? "Reciclando: en unos minutos tenes 10 piezas (carrusel, post, newsletter, texto del reel...) en Ideas de Instagram." : "EnClips esta terminando otro pedido. Proba en un rato.", !ok); }); }, true);
function tarjetaRegistrado(t) {
  return `<label class="reg"><input type="checkbox" data-sel="${t.id}" ${marcado.has(t.id) ? "checked" : ""}><span class="th-wrap">${miniTrabajo(t)}${t.video ? `<button class="th-play" data-play="${t.id}" title="Ver el video">&#9654;</button>` : ""}</span><span class="nombre">${esc(t.nombre)}${viralBadge(t)} <button class="s chico" data-reciclar="${t.id}" title="De este video salen 10 piezas: carrusel, post, newsletter, texto del reel y mas">&#9851; Reciclar</button><span class="notas-caja ${t.notas || notasAbiertas.has(t.id) ? "abierta" : ""}" data-caja="${t.id}"><button class="notas-btn" data-abrir="${t.id}">&#9998; ${t.notas ? "Tus notas" : "Agregar notas para la edicion"}</button><span class="notas-cuerpo"><textarea class="notas" data-notas="${t.id}" rows="2" placeholder="Contale a la IA que tener en cuenta en este video">${esc(t.notas || "")}</textarea><span class="chips">${["Sin musica", "Corta el principio", "Resalta la frase final", "Menos texto en pantalla", "Ritmo mas rapido"].map((x) => `<button class="chip" data-chip="${t.id}">${x}</button>`).join("")}</span></span></span></span><span class="rec-col"><button class="s chico" data-mc="${t.id}" data-v="${t.modo_clips ? 0 : 1}" title="Pasarlo a la otra pestana">${t.modo_clips ? "Pasar a Editar" : "Pasar a Sacar clips"}</button>${cajaRecursos(t)}<button class="s chico" data-a="quitar" data-id="${t.id}" title="Sacar de la lista">Sacar</button></span></label>`;
}
let FOTO = undefined;
function heroInicio() {
  const pf = (S.config && S.config.perfil) || {}, nom = (pf.nombre || (S.marca && S.marca.nombre) || "").split(" ")[0] || "creador";
  const ed = S.trabajos.filter((t) => t.estado === "terminado").length, enc = S.trabajos.filter((t) => t.pipeline === "cola" || t.pipeline === "trabajando").length, cl = S.trabajos.filter((t) => t.tipo === "clip" || t.padre_clips).length;
  const foto = FOTO && FOTO.ruta ? `<img class="hero-foto" src="${fileUrl(FOTO.ruta)}?t=${FOTO.t}">` : `<button class="hero-sinfoto" data-foto="1"><b>+</b><span>Subi tu foto</span><small>EnClips le saca el fondo</small></button>`;
  return `<div class="hero-ini"><div class="hero-glow"></div><div class="hero-anillo"></div>
    <div class="hero-txt"><span class="hero-pill">Tu estudio de edicion</span><h1 class="hero-h">Hola, ${esc(nom)}.</h1></div><div class="hero-botones">${FOTO && FOTO.ruta ? `<button class="s chico" data-foto="1">Subir otra</button>` : ""}</div>
    ${foto}
    <div class="hero-stats"><div><b>${cl}</b><span>Clips</span><i></i></div><div><b>${enc}</b><span>En proceso</span><i></i></div></div></div>`;
}
let FOTO_IG = false, NOCHE_C = null;
function nocheCard() {
  if (NOCHE_C === null) { NOCHE_C = {}; api.nocheConfig().then((r) => { NOCHE_C = r || {}; if (vista === "inicio" && fase !== "estilo") pintar(); }); }
  const n = NOCHE_C || {}, pend = S.trabajos.filter((t) => t.programado).length;
  return `<div class="tarjeta noche-card"><div class="noche-ic">&#9790;</div><div style="flex:1"><h3>De dia vos, de noche tu editor</h3>
  <p class="sub" style="margin:4px 0 0">Usa EnClips todo el dia para ideas, carruseles y tu marca. Los videos programalos para la noche: a las <b>${esc(n.hora || "01:00")}</b> EnClips edita con <b>toda la potencia de tu compu</b> y sin apurarse, por eso salen mejor. Antes de dormir deja la compu prendida, enchufada y con todo cerrado menos EnClips. Si lo necesitas ya, tambien podes tocar <b>Editar ahora</b>.</p>
  ${pend ? `<p class="sub" style="margin:8px 0 0"><b>${pend} video${pend > 1 ? "s" : ""} programado${pend > 1 ? "s" : ""} para esta noche.</b></p>` : ""}</div><button class="s chico" data-ir-compu="1">Configurar</button></div>`;
}
function ligarHero(c) {
  const ig = ((S.config && S.config.perfil) || {}).instagram;
  if (FOTO === undefined) { FOTO = null; api.fotoPerfilVer().then((f) => { FOTO = f; if (f && vista === "inicio" && fase !== "estilo") pintar(); }); }
  c.querySelectorAll("[data-foto]").forEach((b) => (b.onclick = () => acc(async () => { aviso("Sacandole el fondo a tu foto..."); const r = await api.fotoPerfil(); if (!r) return; if (r.error) return aviso(r.error, true); FOTO = await api.fotoPerfilVer(); pintar(); aviso("Listo: tu foto ya esta en el Inicio."); })));
  c.querySelectorAll("[data-ir-compu]").forEach((b) => (b.onclick = () => ir("compu")));
  c.querySelectorAll("[data-foto-ig]").forEach((b) => (b.onclick = () => acc(async () => { aviso("Trayendo tu foto de Instagram en alta calidad. Si te lo pide, inicia sesion una sola vez."); const r = await api.fotoInstagram(true); if (r && r.error) return aviso(r.error, true); FOTO = await api.fotoPerfilVer(); pintar(); aviso("Listo: tu foto de Instagram ya esta en el Inicio."); })));
}
function inicio(c) {
  if (!S.plan) { c.innerHTML = `<h1>Bienvenido a EnClips</h1><p class="sub">Para empezar ingresa tu codigo de licencia.</p>${cajaCodigo()}`; ligarCodigo(c); return; }
  const regs = S.trabajos.filter((t) => t.estado === "registrado" && !t.pipeline);
  if (fase === "estilo") return pasoEstilo(c);
  c.innerHTML = heroInicio() + nocheCard() + `<div class="pasoetq"><b>Paso 1</b> de 2 &middot; Cargar videos</div><h1>Editar videos</h1><p class="sub">Suelta tus videos. No se procesa nada hasta que toques Editar.</p>
  <div class="pest-ini"><button class="${pestIni === "editar" ? "act" : ""}" data-pi="editar">&#127916; Editar<span>Tu video grabado sale editado</span></button>${puede("clips") ? `<button class="${pestIni === "clips" ? "act" : ""}" data-pi="clips">&#9986; Sacar clips<span>De un video largo salen varios clips</span></button>` : `<button data-mejorar="inicial" data-que="Sacar clips de videos largos">&#9986; Sacar clips ${CORONA}<span>Plan Base o superior</span></button>`}</div>
  <div class="zona" id="zona">${pestIni === "clips" ? `<h2>Suelta tu video largo aca</h2><p class="sub" style="margin:0 0 16px">Un podcast, un vivo o un video de YouTube. EnClips busca los mejores momentos y saca varios clips.</p>` : `<h2>Suelta tus videos aca</h2><p class="sub" style="margin:0 0 16px">o ponelos en la carpeta "Videos crudos" y aparecen solos</p>`}<button class="b" id="elegir">Elegir videos</button><div class="link-yt"><span class="sub">o pega el link de un video de YouTube</span><div class="fila" style="gap:8px;flex-wrap:nowrap;margin-top:8px"><input id="link-yt" placeholder="https://www.youtube.com/watch?v=..." style="flex:1;min-width:0"><button class="s" id="bajar-yt">Traer video</button></div></div></div>
  <div id="reg-caja"></div>
  <div id="trabajos"></div>`;
  ligarHero(c);
  const z = $("#zona");
  z.ondragover = (e) => { e.preventDefault(); z.classList.add("sobre"); }; z.ondragleave = () => z.classList.remove("sobre");
  // varias tomas de un mismo video (dueno, 2026-12-14): se pregunta y se unen en orden de numero en un solo crudo
  const sumarVideos = async (rutas) => { const vs = (rutas || []).filter((x) => /\.(mp4|mov|m4v|mkv|webm)$/i.test(String(x)));
    if (vs.length > 1 && confirm(`Elegiste ${vs.length} videos.\n\nAceptar: son TOMAS de un mismo video. Las unimos en orden (toma 1, 2, 3...) y sale un solo video editado.\nCancelar: son videos distintos y se edita cada uno por separado.`)) { aviso("Uniendo las " + vs.length + " tomas en un solo video..."); return api.agregarTomas(vs, pestIni); }
    return api.agregarVideos(rutas, pestIni); };
  z.ondrop = (e) => { e.preventDefault(); z.classList.remove("sobre"); const rs = [...e.dataTransfer.files].map((f) => api.rutaDe(f)); acc(async () => { const ids = await sumarVideos(await Promise.all(rs)); await refrescar(true); if (pestIni === "editar" && ids && ids.length) abrirAsistente(ids[0]); }); };
  const bajar = $("#bajar-yt"); if (bajar) bajar.onclick = () => { const u = $("#link-yt").value.trim(); if (!u) return aviso("Pega el link del video.", true); $("#link-yt").value = ""; const modo = pestIni;
    encolarLink(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40), () => api.agregarLink(u, modo), async (nid) => { aviso(modo === "clips" ? "Listo: el video ya esta en tu lista para sacar clips." : "Listo: el video ya esta en tu lista."); await refrescar(true); if (modo === "editar" && nid && !COLA_LINKS.slice(1).length && !document.getElementById("asis")) { await cargar(); abrirAsistente(nid); } }); };
  const lk = $("#link-yt"); if (lk) { lk.onclick = (e) => e.stopPropagation(); lk.onkeydown = (e) => { if (e.key === "Enter") bajar.click(); }; }
  c.querySelectorAll("[data-pi]").forEach((b) => (b.onclick = () => { pestIni = b.dataset.pi; inicio(c); }));
  $("#elegir").onclick = () => acc(async () => { const r = await api.elegirArchivo("video"); if (r && r.length) { const ids = await sumarVideos(r); await refrescar(true); if (pestIni === "editar" && ids && ids.length) abrirAsistente(ids[0]); } });
  trabajosVista();
}
function cajaRecursos(t) {
  const rs = (S.recursos || {})[t.id] || [];
  return `<button class="s chico" data-efx="${t.id}" title="Elegi efectos para este video">&#10024; Efectos${(t.efectos || []).length ? " (" + t.efectos.length + ")" : ""}</button> <span class="rec" data-rec="${t.id}"><button class="s chico" data-recadd="${t.id}" title="Fotos, b-roll o clips para meter en este video">&#128206; Recursos${rs.length ? " (" + rs.length + ")" : ""}</button>${rs.length ? `<span class="rec-lista">${rs.map((r) => `<span class="rec-it" title="${esc(r.nombre)}">${/\.(mp4|mov|m4v|webm)$/i.test(r.nombre) ? `<video src="${furl(r.ruta)}#t=0.5" muted preload="metadata"></video>` : `<img src="${furl(r.ruta)}">`}<button data-recdel="${t.id}" data-n="${esc(r.nombre)}" title="Sacar">&times;</button></span>`).join("")}</span>` : ""}</span>`;
}
// Modo rapido: estilo automatico + variaciones segun plan y compu + musica automatica (si hay canciones)
const versRapido = () => Math.min(5, (S.plan || {}).versiones || 0);
// 0.9.9: no hay edicion directa. Toda edicion pasa por el paso a paso (la referencia es obligatoria).
// En Sacar clips, el boton solo corta los clips; despues aparecen en Editar como paquete y se editan con el paso a paso.
async function editarYa(ids) {
  if (!ids.length) return;
  if (pestIni === "clips") { await api.editar(ids, { estilo: "auto", salida: "9:16", versiones: 0, marcaId: op.marcaId || "principal", soloClips: true }); ids.forEach((id) => marcado.delete(id)); aviso("Sacando los clips. Cuando terminen aparecen en Editar como un paquete y los editas con el paso a paso."); await cargar(); pintar(); return; }
  abrirAsistente(ids[0], ids);
}
function pintarRegistrados() {
  const caja = $("#reg-caja"); if (!caja) return;
  if (document.activeElement && document.activeElement.matches(".notas")) return; // no borrar lo que estas escribiendo
  const regs = S.trabajos.filter((t) => t.estado === "registrado" && !t.pipeline && !!t.modo_clips === (pestIni === "clips")).sort((a, b) => (b.puntaje_viral ?? -1) - (a.puntaje_viral ?? -1));
  regs.forEach((t) => { if (!pintarRegistrados.vistos.has(t.id)) { pintarRegistrados.vistos.add(t.id); marcado.add(t.id); } });
  caja.innerHTML = regs.length ? `<h2 style="margin:26px 0 12px">${pestIni === "clips" ? "Para sacar clips" : "Para editar"} (${regs.length})</h2><div class="tarjeta regs">${regs.map(tarjetaRegistrado).join("")}</div>
    <div class="fila" style="margin-bottom:8px"><button class="b grande" id="editar-ya" ${[...marcado].some((id) => regs.find((r) => r.id === id)) ? "" : "disabled"}>${pestIni === "clips" ? "&#9986; Sacar los clips" : "&#9889; Editar paso a paso"}${costo(costoDe([...marcado].filter((id) => regs.find((r) => r.id === id)), pestIni))}</button>${pestIni === "clips" || !versRapido() ? "" : `<button class="b" id="editar-ya5" ${[...marcado].some((id) => regs.find((r) => r.id === id)) ? "" : "disabled"}>&#9889; Editar mi video en ${versRapido()} estilos distintos</button>`}${pestIni === "clips" ? `<button class="s" id="solo-clips" ${[...marcado].some((id) => regs.find((r) => r.id === id)) ? "" : "disabled"}>&#9986; Solo sacar los clips${costo(costoDe([...marcado].filter((id) => regs.find((r) => r.id === id)), "solo"))}</button>` : ""}<button class="s" id="sig-estilo" ${[...marcado].some((id) => regs.find((r) => r.id === id)) ? "" : "disabled"}>Elegir yo el estilo, las variaciones y la musica</button>${claudeOk() ? "" : '<span class="pill av">Claude sin conectar</span><button class="s chico" id="irclaude">Conectar</button>'}</div><p class="sub" id="rap-info" style="font-size:12.5px;margin:0 0 8px"></p>` : "";
  caja.querySelectorAll("[data-sel]").forEach((i) => (i.onchange = () => { i.checked ? marcado.add(i.dataset.sel) : marcado.delete(i.dataset.sel); pintarRegistrados(); }));
  caja.querySelectorAll("[data-abrir]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); notasAbiertas.add(b.dataset.abrir); b.closest(".notas-caja").classList.add("abierta"); const x = caja.querySelector(`[data-notas="${b.dataset.abrir}"]`); x.focus(); }));
  caja.querySelectorAll("[data-chip]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); const x = caja.querySelector(`[data-notas="${b.dataset.chip}"]`); x.value = (x.value.trim() ? x.value.trim().replace(/[.,]?$/, ". ") : "") + b.textContent + "."; api.notas(b.dataset.chip, x.value); }));
  caja.querySelectorAll("[data-notas]").forEach((x) => { x.onclick = (e) => e.preventDefault(); x.oninput = () => { clearTimeout(x.t); x.t = setTimeout(() => api.notas(x.dataset.notas, x.value), 400); }; x.onblur = () => api.notas(x.dataset.notas, x.value); });
  caja.querySelectorAll("[data-a=quitar]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); acc(async () => { await api.quitarVideo(b.dataset.id); marcado.delete(b.dataset.id); await refrescar(true); }); }));
  const sig = $("#sig-estilo"); if (sig) sig.remove(); const so0 = $("#solo-clips"); if (so0) so0.remove();
  const so = $("#solo-clips"); if (so) so.onclick = () => acc(async () => { const ids = [...marcado].filter((id) => regs.find((r) => r.id === id)); await api.editar(ids, { estilo: "auto", salida: "9:16", versiones: 0, marcaId: op.marcaId || "principal", soloClips: true }); ids.forEach((id) => marcado.delete(id)); aviso("Listo: se sacan los clips. Cuando terminen aparecen en la pestana Editar, listos para editar."); await cargar(); pintar(); });
  caja.querySelectorAll("[data-play]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const t = S.trabajos.find((x) => x.id === b.dataset.play); if (t && t.video) verVideoModal(t.video, t.nombre); }));
  const ya = $("#editar-ya"); if (ya) ya.onclick = () => acc(() => editarYa([...marcado].filter((id) => regs.find((r) => r.id === id))));
  const ya5 = $("#editar-ya5"); if (ya5) ya5.remove();
  const nRap = $("#rap-info"); if (nRap) nRap.textContent = pestIni === "clips" ? `EnClips busca los mejores momentos (1 clip cada 2 minutos de video, hasta 10), a cada clip le elige el estilo y salen ${versRapido()} variaciones de cada uno.` : `"Editar mi video": EnClips elige el mejor estilo y te lo devuelve editado. "En ${versRapido()} estilos distintos": ademas te da el mismo video editado de ${versRapido()} formas diferentes (variaciones), para probar cual funciona mejor${(S.musica || []).length ? ", con musica (y una copia sin musica)" : ""}.`;
  caja.querySelectorAll("[data-mc]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); acc(async () => { await api.modoClips(b.dataset.mc, b.dataset.v === "1"); marcado.delete(b.dataset.mc); await cargar(); pintarRegistrados(); aviso(b.dataset.v === "1" ? "Lo pasaste a Sacar clips." : "Lo pasaste a Editar."); }); }));
  caja.querySelectorAll("[data-efx]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); bibliotecaEfectos(b.dataset.efx); }));
  caja.querySelectorAll("[data-recadd]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); acc(async () => { const n = await api.recursosAgregar(b.dataset.recadd); if (n) aviso(n + " recurso" + (n > 1 ? "s" : "") + " agregado" + (n > 1 ? "s" : "") + ". Claude los va a ubicar en el video."); await cargar(); pintarRegistrados(); }); }));
  caja.querySelectorAll("[data-recdel]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); acc(async () => { await api.recursosQuitar(b.dataset.recdel, b.dataset.n); await cargar(); pintarRegistrados(); }); }));
  caja.querySelectorAll("[data-rec]").forEach((z) => { z.ondragover = (e) => { e.preventDefault(); e.stopPropagation(); z.classList.add("sobre"); }; z.ondragleave = () => z.classList.remove("sobre");
    z.ondrop = (e) => { e.preventDefault(); e.stopPropagation(); z.classList.remove("sobre"); const rs = [...e.dataTransfer.files].map((f) => api.rutaDe(f)); acc(async () => { const n = await api.recursosAgregar(z.dataset.rec, rs); aviso(n ? n + " recurso(s) agregado(s)." : "Solo fotos o videos.", !n); await cargar(); pintarRegistrados(); }); }; });
  const ic = $("#irclaude"); if (ic) ic.onclick = () => ir("claude");
}
// seleccion multiple (0.8.3): archivar o eliminar varios juntos
const SEL = new Set(); let modoSel = false;
const conChk = (t, h) => (modoSel ? h.replace('<div class="tarjeta trab"', `<div class="tarjeta trab trab-selc ${SEL.has(t.id) ? "sel" : ""}" data-selid="${t.id}"><input type="checkbox" class="trab-chk" tabindex="-1" ${SEL.has(t.id) ? "checked" : ""}`) : h);
let pestIni = "editar"; pintarRegistrados.vistos = new Set(); let verArchivados = false; const notasAbiertas = new Set();
function trabajosVista() {
  pintarRegistrados();
  const d = $("#trabajos"); if (!d) return;
  const todos = S.trabajos.filter((t) => t.pipeline || t.estado === "terminado" || t.estado === "error"), narch = todos.filter((t) => t.archivado).length;
  const hechos = todos.filter((t) => !!t.archivado === verArchivados);
  const cola = S.agenteCola || {};
  d.innerHTML = hechos.length || narch ? `<div class="cab" style="margin:26px 0 12px"><h2 style="margin:0">${verArchivados ? "Archivados" : "En proceso y listos"}</h2>${hechos.length ? `<button class="s chico" data-a="selModo" style="margin-left:auto;margin-right:8px">${modoSel ? "Cancelar" : "Seleccionar"}</button>` : ""}${narch || verArchivados ? `<button class="s chico" data-a="verArch">${verArchivados ? "Volver" : "Archivados (" + narch + ")"}</button>` : ""}</div>${cola.paralelo ? `<p class="sub" style="margin:-4px 0 14px">Se editan de a ${cola.paralelo} video${cola.paralelo > 1 ? "s" : ""} a la vez para que tu compu no se trabe.</p>` : ""}${modoSel ? `<div class="sel-barra"><b>${[...SEL].filter((x) => hechos.some((t) => t.id === x)).length} seleccionado(s)</b><button class="s chico" data-a="selTodos">${hechos.every((t) => SEL.has(t.id)) ? "Ninguno" : "Todos"}</button><button class="s chico" data-a="selArch">${verArchivados ? "Desarchivar" : "Archivar"}</button><button class="s chico rojo" data-a="selBorrar">Eliminar</button><button class="s chico" data-a="selFin" style="margin-left:auto">Listo</button></div>` : ""}${hechos.map((t) => conChk(t, tarjetaTrabajo(t))).join("")}` : "";
  // en modo seleccion, tocar la tarjeta la marca o desmarca (los botones de adentro siguen andando)
  d.querySelectorAll("[data-selid]").forEach((cd) => (cd.onclick = (e) => { if (e.target.closest("button,a,video,textarea,input:not(.trab-chk)")) return; const id = cd.dataset.selid; SEL.has(id) ? SEL.delete(id) : SEL.add(id); trabajosVista(); }));
  d.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => acc(async () => {
    const a = b.dataset.a, id = b.dataset.id;
    if (a === "abrir") return api.abrir(b.dataset.p);
    if (a === "reint") await api.reintentar(id);
    if (a === "portada") { b.style.opacity = ".5"; const r = await api.usarPortada(id, +b.dataset.n); aviso(r && r.ok === false ? (r.error || "No se pudo poner la portada.") : "Listo: esa escena es la portada del video."); }
    if (a === "solucionar") { const tj = (S.trabajos || []).find((x) => x.id === id) || {}; return solucionarError(tj.mensaje || tj.error || "", id); }
    if (a === "archivar") { const t = S.trabajos.find((x) => x.id === id), si = !t.archivado; if (si && !confirm("Seguro que lo queres archivar? Lo vas a encontrar en Archivados.")) return; await api.archivar(id, si); aviso(si ? "Archivado." : "Volvio a la lista."); }
    if (a === "eliminar") { if (!confirm("Seguro que lo queres eliminar? Se borra de EnClips. El video que ya esta en tu carpeta Videos editados no se toca.")) return;
      document.querySelectorAll("video").forEach((v) => { if (decodeURIComponent(v.currentSrc || v.src || "").includes(id)) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} } });
      await api.eliminar(id); aviso("Eliminado."); }
    if (a === "verArch") { verArchivados = !verArchivados; SEL.clear(); }
    if (a === "selModo" || a === "selFin") { modoSel = a === "selModo" ? !modoSel : false; SEL.clear(); }
    if (a === "selTodos") { const vis = S.trabajos.filter((t) => !!t.archivado === verArchivados); if (vis.every((t) => SEL.has(t.id))) SEL.clear(); else vis.forEach((t) => SEL.add(t.id)); }
    if (a === "selArch" || a === "selBorrar") { const ids = [...SEL].filter((x) => S.trabajos.some((t) => t.id === x && !!t.archivado === verArchivados)); if (!ids.length) return aviso("Marca al menos un video.", true);
      if (a === "selArch") { await Promise.all(ids.map((x) => api.archivar(x, !verArchivados))); aviso(`${ids.length} video(s) ${verArchivados ? "volvieron a la lista" : "archivado(s)"}.`); }
      else { if (!confirm(`Eliminar ${ids.length} video(s) de EnClips? Los que ya estan en tu carpeta Videos editados no se tocan.`)) return;
        document.querySelectorAll("video").forEach((v) => { const src = decodeURIComponent(v.currentSrc || v.src || ""); if (ids.some((x) => src.includes(x))) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} } });
        for (const x of ids) await api.eliminar(x); aviso(`${ids.length} video(s) eliminado(s).`); }
      SEL.clear(); modoSel = false; }
    if (a === "probar-ahora") { await api.probarAhora(); aviso("Listo: EnClips vuelve a intentar ahora. Si tu limite sigue alcanzado, queda en espera otra vez."); }
    if (a === "adelantar") { await api.adelantar(id); aviso("Listo: es el siguiente. Arranca cuando termine el que se esta editando."); }
    if (a === "verVers") { versAbiertas.has(id) ? versAbiertas.delete(id) : versAbiertas.add(id); }
    if (a === "vPublicar") { pubSel = b.dataset.p; return ir("publicar"); }
    if (a === "vCambio") { const cx = document.getElementById("vc-" + b.dataset.k); cx.classList.toggle("oculto"); cx.querySelector("textarea").focus(); return; }
    if (a === "vCambioOk") { const tx = document.getElementById("vc-" + b.dataset.k).querySelector("textarea").value.trim(); if (!tx) return aviso("Contanos que queres cambiar.", true); if (!confirm("La IA va a rehacer esta variacion con tu cambio. Tarda unos minutos. Seguir?")) return; await api.versionCambio(id, b.dataset.p, tx); aviso("Listo: se esta rehaciendo esta variacion."); }
    if (a === "vEditor" || a === "editor") { if (b.dataset.abriendo) return; const txt = b.textContent; b.dataset.abriendo = "1"; b.disabled = true; b.innerHTML = '<span class="spin"></span>Abriendo el panel...'; aviso("Se abrio una ventana: ahi ves como se prepara tu video para el panel."); try { await (a === "vEditor" ? api.versionEditor(id, b.dataset.p) : api.abrirEditor(id)); } finally { b.disabled = false; b.textContent = txt; delete b.dataset.abriendo; } return; }
    if (a === "cambio") { const cx = document.getElementById("cc-" + id); cx.classList.toggle("oculto"); cx.querySelector("textarea").focus(); return; }
    if (a === "cambioOk") { const tx = document.getElementById("cc-" + id).querySelector("textarea").value.trim(); if (!tx) return aviso("Contanos que queres cambiar.", true); if (!confirm("La IA va a rehacer este video con tu cambio. Tarda unos minutos. Seguir?")) return; await api.pedirCambio(id, tx); aviso("Listo: se esta rehaciendo con tu cambio."); }

    if (a === "parar") { if (!confirm("Parar este video? Lo que ya se hizo se descarta y vuelve a la lista para editar.")) return; await api.detener(id); aviso("Parado."); }
    if (a === "elegirVers") return elegirVersiones(id);
    if (a === "versionesMas") { const ya = (S.trabajos.find((x) => x.id === id).vers || []).length; if (!confirm(`Ya tenes ${ya} variaciones de este video. Vamos a sumar ${S.plan.versiones} mas, cada una con un estilo que todavia no usaste (las que ya tenes no se tocan).\nTarda unos ${minVers(S.plan.versiones)} minutos. Seguir?`)) return; await api.masVersiones(id, S.plan.versiones, true); aviso("Sumando variaciones nuevas..."); }
    if (a === "versiones") { if (!confirm(`Vas a armar ${S.plan.versiones} variaciones de este video.\nTarda unos ${minVers(S.plan.versiones)} minutos y la compu va a estar ocupada. Seguir?`)) return; await api.masVersiones(id, S.plan.versiones); }
    if (a === "publicar") { const t = S.trabajos.find((x) => x.id === id); pubSel = t.final; return ir("publicar"); }
    refrescar(true);
  })));
}
function pasoEstilo(c) {
  const ok = new Set(S.permitidos), sel = [...marcado].filter((id) => S.trabajos.some((t) => t.id === id && t.estado === "registrado" && !t.pipeline && !!t.modo_clips === (pestIni === "clips")));
  if (!sel.length) { fase = "cargar"; return inicio(c); }
  if (op.estilo !== "auto" && !ok.has(op.estilo)) op.estilo = "auto";
  if (op.versiones > S.plan.versiones) op.versiones = S.plan.versiones;
  const lista = S.estilos.filter((e) => !e.obligatorio && pasaFiltro(e)).sort((a, b) => (b.viral ? 1 : 0) - (a.viral ? 1 : 0));
  const libres = lista.filter((e) => e.variantes.some((v) => ok.has(v.id))), bloqueados = lista.filter((e) => !e.variantes.some((v) => ok.has(v.id)));
  const tiles = libres.map((e) => { const vs = e.variantes.filter((v) => ok.has(v.id)); const cur = sel_est[e.id] && ok.has(sel_est[e.id]) ? sel_est[e.id] : vs[0].id; return tarjEstilo(e, vs, cur, { pick: true, sel: puede("masVersiones") ? (op.multi || []) : op.estilo }); }).join("") + bloqueados.map((e) => tarjEstilo(e, e.variantes, e.variantes[0].id, { bloq: true })).join("");
  const marcas = S.marcas || [{ id: "principal", nombre: "Mi marca" }]; if (!(S.musica || []).length && op.musica === "auto") op.musica = "no";
  c.innerHTML = `<div class="pasoetq"><b>Paso 2</b> de 2 &middot; Estilo y opciones</div><h1>Que estilo queres?</h1><p class="sub">${sel.length} video${sel.length > 1 ? "s" : ""} para editar. ${puede("masVersiones") ? "Toca uno o varios estilos: el primero es tu video y los demas salen como variaciones. O deja que EnClips elija" : "Elegi un estilo o deja que EnClips elija el mejor para cada video"}.</p>
  <div class="est-reco ${op.estilo === "auto" ? "sel" : ""}" data-pick="auto"><div class="chispa">&#10022;</div><div class="txt"><b>Recomendame vos</b><span>Claude mira cada video y elige el estilo que mejor le queda. Lo mas rapido si no sabes cual elegir.</span></div><div class="est-check">&#10003;</div></div>
  ${chipsEstilos()}<div class="est-grid" id="cat">${tiles || '<p class="sub">No hay estilos de este tipo.</p>'}</div>
  <div class="tarjeta" style="margin-top:20px"><h3>Opciones</h3><div class="fila" style="margin-top:12px;align-items:flex-end">
    <label>Formato<select id="o-salida"><option value="9:16" ${op.salida === "9:16" ? "selected" : ""}>Vertical (Reels, TikTok, Shorts)</option><option value="16:9" ${op.salida === "16:9" ? "selected" : ""} ${puede("horizontal") ? "" : "disabled"}>Horizontal ${puede("horizontal") ? "(YouTube)" : "(desde plan Creador)"}</option></select></label>
    ${puede("masVersiones") && (op.multi || []).length ? `<label>Variaciones<span class="sub" style="padding:10px 0;display:block">${(op.multi || []).length - 1} (el primer estilo que tocaste es el principal; los demas, sus variaciones)</span></label>` : `<label>Variaciones para probar<select id="o-vers">${(puede("masVersiones") ? Array.from({ length: S.plan.versiones + 1 }, (_, i) => i) : [0, S.plan.versiones]).map((i) => `<option value="${i}" ${op.versiones === i ? "selected" : ""}>${i === 0 ? "Ninguna" : i}</option>`).join("")}</select></label>`}
    <label>Musica<select id="o-mus"><option value="auto" ${op.musica === "auto" ? "selected" : ""} ${(S.musica || []).length ? "" : "disabled"}>Que la elija EnClips</option><option value="no" ${op.musica === "no" || !(S.musica || []).length ? "selected" : ""}>Sin musica</option>${(S.musica || []).map((m) => `<option value="${esc(m.nombre)}" ${op.musica === m.nombre ? "selected" : ""}>${esc(m.nombre.replace(/\.\w+$/, ""))}</option>`).join("")}</select></label>
    <label>Marca<select id="o-marca" ${marcas.length > 1 ? "" : "disabled"}>${marcas.map((m) => `<option value="${m.id}" ${op.marcaId === m.id ? "selected" : ""}>${esc(m.nombre || m.id)}</option>`).join("")}</select></label></div>
    <div class="mus-caja"><span class="sub" style="font-size:13px">${(S.musica || []).length ? (S.musica.length + " cancion" + (S.musica.length > 1 ? "es" : "") + " en tu musica. Con musica sale tambien una copia sin musica.") : "Todavia no cargaste musica."}</span><button class="s chico" id="mus-add">+ Agregar canciones</button><button class="s chico" id="mus-tt">Ver sonidos en tendencia de TikTok</button></div>
    <p class="sub" style="margin:8px 0 0;font-size:12px">Para Instagram y YouTube usa musica libre de derechos. Los sonidos de TikTok solo se pueden usar adentro de TikTok: agregalo ahi al publicar.</p>
    <p class="sub" style="margin:12px 0 0;font-size:13px">${S.marca ? "Se usan los colores y letras de tu marca guardada." : "Todavia no guardaste tu marca: se usan los colores de cada estilo."}</p></div>
  <div class="fila"><button class="s" id="atras">Atras</button><button class="b" id="editar">Editar ahora${costo(costoDe(sel))}</button><button class="b noche-b" id="programar" title="Se edita solo a la noche, con toda tu compu y sin apuro">Programar para esta noche</button>${claudeOk() ? "" : '<span class="pill av">Claude sin conectar: sin el, el texto sale mas simple</span>'}</div>`;
  // planes con variaciones a eleccion: se eligen varios estilos; el primero es el video principal y el resto, sus variaciones
  const multi = !!puede("masVersiones");
  const tocar = (id) => { if (!multi) { op.estilo = id; return; } if (id === "auto") { op.multi = []; op.estilo = "auto"; return; }
    op.multi = op.multi || []; op.multi = op.multi.includes(id) ? op.multi.filter((x) => x !== id) : [...op.multi, id]; op.estilo = op.multi[0] || "auto"; op.versiones = Math.max(0, op.multi.length - 1); };
  ligarEstilos(c, (e, v) => { sel_est[e] = v; tocar(v); pasoEstilo(c); }, () => pasoEstilo(c));
  c.querySelectorAll("[data-pick]").forEach((t) => (t.onclick = (e) => { if (e.target.closest(".evar")) return; tocar(t.dataset.pick); pasoEstilo(c); }));
  $("#o-salida").onchange = (e) => (op.salida = e.target.value); if ($("#o-vers")) $("#o-vers").onchange = (e) => (op.versiones = +e.target.value); $("#o-marca").onchange = (e) => (op.marcaId = e.target.value);
  $("#o-mus").onchange = (e) => (op.musica = e.target.value);
  $("#mus-add").onclick = () => acc(async () => { const n = await api.musicaAgregar(); if (n) { await cargar(); if (op.musica === "no") op.musica = "auto"; pasoEstilo(c); aviso(n + " cancion(es) agregada(s)."); } });
  $("#mus-tt").onclick = () => api.abrirLink("https://ads.tiktok.com/business/creativecenter/inspiration/popular/music/pc/es");
  $("#atras").onclick = () => { fase = "cargar"; pintar(); };
  $("#programar").onclick = () => acc(async () => {
    const r = await api.programarEdicion(sel, { ...op, elegidos: multi && (op.multi || []).length > 1 ? op.multi.slice(1) : undefined }); sel.forEach((id) => marcado.delete(id)); fase = "cargar";
    aviso(`Listo: se editan esta noche a las ${r.hora}. Deja la compu prendida, enchufada y con EnClips abierto (lo demas cerrado).`); await cargar(); pintar(); });
  $("#editar").onclick = () => acc(async () => {
    if (!claudeOk() && !confirm("Claude no esta conectado. Sin Claude el texto del video sale basico. Seguir igual?")) return;
    if (op.versiones > 0 && !confirm(`Vas a editar ${sel.length} video${sel.length > 1 ? "s" : ""} con ${op.versiones} version${op.versiones > 1 ? "es" : ""} cada uno.\nTarda unos ${sel.length * (4 + minVers(op.versiones))} minutos en total. Podes pararlo cuando quieras con el boton Parar.\n\nSeguir?`)) return;
    await api.editar(sel, { ...op, elegidos: multi && (op.multi || []).length > 1 ? op.multi.slice(1) : undefined }); sel.forEach((id) => marcado.delete(id)); fase = "cargar"; aviso("Listo: se editan en segundo plano. Podes seguir usando la app."); await cargar(); pintar();
  });
}
/* tarjetas de estilo compartidas (catalogo y paso 2) */
const CATS = [["todos", "Todos"], ["viral", "Virales ahora"], ["hablado", "Hablado a camara"], ["podcast", "Podcast"], ["clase", "Clase / explicar"], ["historia", "Historia"], ["horizontal", "Horizontal"]];
let filtroEst = "todos";
const pasaFiltro = (e) => filtroEst === "todos" || (filtroEst === "viral" ? e.viral : (e.categoria || []).includes(filtroEst));
const chipsEstilos = () => `<div class="est-chips">${CATS.filter(([k]) => k === "todos" || S.estilos.some((e) => (k === "viral" ? e.viral : (e.categoria || []).includes(k)))).map(([k, n]) => `<button class="chip ${filtroEst === k ? "act" : ""}" data-cat="${k}">${n}<span>${S.estilos.filter((e) => !e.obligatorio && (k === "todos" || (k === "viral" ? e.viral : (e.categoria || []).includes(k)))).length}</span></button>`).join("")}</div>`;
function tarjEstilo(e, vs, cur, o) {
  const v = e.variantes.find((x) => x.id === cur) || vs[0], h = v.formato === "h", nom = e.serie ? e.id.toUpperCase() + " " + e.nombre : e.nombre, elegido = (Array.isArray(o.sel) ? o.sel.includes(cur) : o.sel === cur) && !o.bloq;
  const attr = o.bloq ? `data-mejorar="inicial" data-que="El estilo ${esc(e.nombre)}"` : o.pick ? `data-pick="${cur}"` : "";
  const mini = vs.length > 1 ? `<div class="evars">${vs.map((x) => `<button class="evar ${x.id === cur ? "act" : ""}" data-e="${e.id}" data-v="${x.id}" data-img="estilos/${x.img}" data-vidv="estilos/vid/${x.id}.mp4" title="${esc(x.nombre || "")}"><img src="estilos/${x.img}" loading="lazy"><i>${x.id.slice(-1).toUpperCase()}</i></button>`).join("")}<span class="evar-nom">${esc(v.nombre || "")}</span></div>` : "";
  return `<div class="est2 ${h ? "h" : "v"} ${o.bloq ? "bloq" : ""} ${elegido ? "sel" : ""} ${e.viral ? "viral" : ""}" ${attr}><div class="marco"><video class="foto" poster="estilos/${v.img}" data-vid="estilos/vid/${v.id}.mp4" muted loop playsinline preload="none"></video>${e.viral ? '<span class="pill viral-tag"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/></svg>VIRAL</span>' : ""}${o.bloq ? `<span class="pill candado">${CORONA}Creador</span>` : ""}${h ? '<span class="pill fmt">16:9</span>' : ""}<div class="est-check">&#10003;</div><button class="vergrande" data-grande="${e.id}" title="Ver grande">&#10530; Ver grande</button></div><div class="cuerpo"><b>${esc(nom)}</b><div class="para">${esc(e.sirve_para)}</div>${mini}</div></div>`;
}
// muestras en video: arrancan solas cuando la tarjeta se ve, y paran cuando sale de la pantalla
// 1.0: un solo observador por zona (antes se creaba uno nuevo en cada repintado y nunca se soltaba: memoria que crecia
// hasta que la pantalla se caia). Maximo 4 videos sonando; arrancan recien cuando el video quedo quieto 250 ms en pantalla
// (no durante el scroll) y al salir se suelta el decodificador.
const OBS_VID = new WeakMap(), VIDS_VIVOS = new Set(), MAX_VIDS = 4;
function soltarVideo(v) { if (!v.getAttribute("src")) return; v.pause(); v.removeAttribute("src"); v.load(); VIDS_VIVOS.delete(v); }
function videosVisibles(c) {
  const viejo = OBS_VID.get(c); if (viejo) viejo.disconnect();
  for (const v of [...VIDS_VIVOS]) if (!v.isConnected) VIDS_VIVOS.delete(v);
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; clearTimeout(v._t);
    if (e.isIntersecting) v._t = setTimeout(() => { if (!v.isConnected) return; if (VIDS_VIVOS.size >= MAX_VIDS) { const viejoV = VIDS_VIVOS.values().next().value; if (viejoV) soltarVideo(viejoV); } if (!v.getAttribute("src")) v.src = v.dataset.vid; VIDS_VIVOS.add(v); v.play().catch(() => {}); }, 250);
    else soltarVideo(v); }), { threshold: 0.35 });
  OBS_VID.set(c, io);
  c.querySelectorAll("video.foto, video.lbv").forEach((v) => { v.onerror = () => { v.removeAttribute("src"); VIDS_VIVOS.delete(v); }; io.observe(v); });
}
function ligarEstilos(c, alElegir, repintar) {
  c.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { filtroEst = b.dataset.cat; repintar(); }));
  c.querySelectorAll(".evar").forEach((b) => {
    const card = b.closest(".est2"), foto = card.querySelector(".foto"), base = [foto.poster, foto.dataset.vid];
    const poner = (img, vid) => { foto.poster = img; foto.dataset.vid = vid; foto.src = vid; foto.play().catch(() => {}); };
    b.onmouseenter = () => poner(b.dataset.img, b.dataset.vidv); b.onmouseleave = () => poner(base[0], base[1]);
    b.onclick = (ev) => { if (card.classList.contains("bloq")) return; ev.stopPropagation(); alElegir(b.dataset.e, b.dataset.v); };
  });
  videosVisibles(c);
  c.querySelectorAll("[data-grande]").forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); verGrande(b.dataset.grande); }));
}
// muestra las 3 variaciones lado a lado en tamano completo
function verGrande(id) {
  const e = S.estilos.find((x) => x.id === id); if (!e) return;
  const caja = document.createElement("div");
  caja.className = "lightbox";
  caja.innerHTML = `<div class="lb-in"><button class="lb-x" title="Cerrar">&times;</button><h2>${esc(e.serie ? e.id.toUpperCase() + " " + e.nombre : e.nombre)}</h2><p class="sub">${esc(e.sirve_para)}</p><div class="lb-vars ${e.variantes[0].formato === "h" ? "h" : "v"}">${e.variantes.map((v) => `<figure><video class="lbv" poster="estilos/${v.img}" data-vid="estilos/vid/${v.id}.mp4" muted loop playsinline preload="none"></video><figcaption><b>${esc(v.id.slice(-1).toUpperCase())} · ${esc(v.nombre || e.nombre)}</b><span>${esc(v.se_ve || "")}</span></figcaption></figure>`).join("")}</div></div>`;
  setTimeout(() => videosVisibles(caja), 50);
  const cerrar = () => { caja.remove(); document.removeEventListener("keydown", tecla); };
  const tecla = (ev) => { if (ev.key === "Escape") cerrar(); };
  caja.onclick = (ev) => { if (ev.target === caja || ev.target.classList.contains("lb-x")) cerrar(); };
  document.addEventListener("keydown", tecla);
  document.body.appendChild(caja);
}
const sel_est = {};
const minVers = (n) => Math.max(1, Math.round(n * 1.2)); // medido: 5 variaciones ~ 6 min extra

/* ---------- LICENCIA ---------- */
function cajaCodigo() { return `<div class="tarjeta" id="caja-cuenta"><h3>Tu cuenta</h3><p class="sub" style="margin:4px 0 0">Cargando...</p></div>`; }
// Cuenta: se entra con el mail con el que se pago (codigo por mail) y el plan se activa solo
let cuentaMail = "";
function ligarCodigo(c, despues, alSaber) {
  const caja = $("#caja-cuenta", c); if (!caja) return;
  const listo = async () => { await cargar(); menu(); despues ? despues() : pintar(); };
  const dibujar = (e) => { if (alSaber) alSaber(e);
    if (e && e.email && e.conectado) { caja.innerHTML = `<h3>Tu cuenta</h3><p class="sub" style="margin:4px 0 12px">Entraste como <b>${esc(e.email)}</b>. ${e.plan ? "Plan " + esc(NIVELES[e.nivel] || nomPlan(e.plan)) + " activo." : (SOLO ? "Ese mail todavia no compro EnClips." : "Ese mail todavia no es miembro de Business Boutique.")}${e.sinInternet ? " (sin internet: se usa el ultimo plan verificado)" : ""}</p><div class="fila"><button class="s" id="cu-act">Actualizar mi plan</button><button class="s" id="cu-salir">Salir de la cuenta</button></div>`;
      ($("#cu-act", caja) || {}).onclick = () => acc(async () => { const r = await api.cuentaEstado(); dibujar(r); await listo(); });
      ($("#cu-salir", caja) || {}).onclick = () => acc(async () => { await api.cuentaSalir(); await listo(); }); return; }
    caja.innerHTML = `<h3>Entra con tu mail</h3><p class="sub" style="margin:4px 0 12px">${SOLO ? `Usa el mail con el que compraste EnClips: se activa solo. Todavia no lo tenes? <a href="${LINK_COMPRA}" target="_blank" rel="noopener">Compralo aca</a>.` : "Usa el mail con el que te sumaste a Business Boutique: EnClips se activa solo."} Te mandamos un codigo de 6 numeros.</p>
      <div class="fila"><input id="cu-mail" type="email" placeholder="tu@mail.com" style="width:260px" value="${esc(cuentaMail)}"><button class="b" id="cu-pedir">Mandame el codigo</button></div>
      <div class="fila oculto" id="cu-paso2" style="margin-top:10px"><input id="cu-cod" inputmode="numeric" maxlength="6" placeholder="123456" style="width:140px"><button class="b" id="cu-entrar">Entrar</button></div>`;
    ($("#cu-pedir", caja) || {}).onclick = () => acc(async () => { cuentaMail = $("#cu-mail", caja).value.trim(); await api.cuentaCodigo(cuentaMail); $("#cu-paso2", caja).classList.remove("oculto"); $("#cu-cod", caja).focus(); aviso("Te mandamos el codigo a " + cuentaMail + ". Revisa tambien el spam."); });
    ($("#cu-entrar", caja) || {}).onclick = () => acc(async () => { const r = await api.cuentaEntrar(cuentaMail, $("#cu-cod", caja).value.trim()); aviso(r.plan ? "Listo: plan " + nomPlan(r.plan) + " activado." : "Entraste. Ese mail todavia no tiene un plan pago."); await listo(); });
  };
  api.cuentaEstado().then(dibujar).catch(() => dibujar(null));
}

/* ---------- ESTILOS (catalogo) ---------- */
const sel = {};
function estilos(c) {
  const ok = new Set(S.permitidos);
  const lista = S.estilos.filter(pasaFiltro).sort((a, b) => (b.viral ? 1 : 0) - (a.viral ? 1 : 0));
  if (modoGaleria) return galeriaEstilos(c, lista);
  c.innerHTML = `<h1>Estilos</h1><span style="float:right;display:flex;gap:8px"><button class="s chico" id="ver-efx">&#10024; Biblioteca de efectos</button><button class="s chico" id="modo-gal">&#9654; Galeria en movimiento</button></span><p class="sub">${S.estilos.length} estilos. ${S.plan ? `Con tu plan ${S.plan.nombre} usas ${S.estilos.filter((e) => e.variantes.some((v) => ok.has(v.id))).length}.` : ""} Cada estilo trae 3 variaciones: pasa el mouse por las miniaturas para verlas o toca "Ver grande".</p>${chipsEstilos()}<div class="est-grid" id="cat"></div>`;
  $("#cat").innerHTML = lista.map((e) => { const libre = e.variantes.some((v) => ok.has(v.id)); return tarjEstilo(e, e.variantes, sel[e.id] || e.variantes[0].id, { bloq: !libre }); }).join("") || '<p class="sub">No hay estilos de este tipo.</p>';
  ligarEstilos(c, (e, v) => { sel[e] = v; estilos(c); }, () => estilos(c));
  $("#modo-gal").onclick = () => { modoGaleria = true; estilos(c); };
  $("#ver-efx").onclick = () => bibliotecaEfectos(null);
}
// Biblioteca de efectos (2026-12-17): efectos sueltos que se piden sin cambiar el estilo. Con id de video, se eligen para ese video.
let EFECTOS = null;
async function bibliotecaEfectos(id) {
  EFECTOS = EFECTOS || (await api.efectosLista());
  const t = id ? S.trabajos.find((x) => x.id === id) : null, elegidos = new Set((t && t.efectos) || []);
  const caja = document.createElement("div"); caja.className = "lightbox";
  const pintar = () => { caja.innerHTML = `<div class="lb-in"><button class="lb-x" title="Cerrar">&times;</button><h2>Biblioteca de efectos</h2><p class="sub">${t ? `Elegi hasta 8 efectos para <b>${esc(t.nombre)}</b>. EnClips los pone donde lo que decis tenga que ver, nunca encima de tu cara.` : "Efectos sueltos que podes pedir en cualquier video, sin cambiar el estilo. Se eligen desde cada video con el boton Efectos."}</p>
    <div class="efx-grid">${EFECTOS.map((e) => `<button class="efx ${elegidos.has(e.id) ? "sel" : ""}" data-e="${e.id}" ${t ? "" : "disabled"}><span class="efx-ic">${e.icono}</span><b>${esc(e.nombre)}</b><span>${esc(e.que_hace)}</span></button>`).join("")}</div>
    ${t ? `<div class="fila" style="margin-top:14px"><button class="b" id="efx-ok">Guardar (${elegidos.size})</button><button class="s" id="efx-no">Sin efectos</button></div>` : ""}</div>`;
    caja.querySelector(".lb-x").onclick = () => caja.remove();
    caja.querySelectorAll(".efx[data-e]").forEach((b) => (b.onclick = () => { const k = b.dataset.e; if (elegidos.has(k)) elegidos.delete(k); else if (elegidos.size < 8) elegidos.add(k); else return aviso("Hasta 8 efectos por video.", true); pintar(); }));
    const ok = caja.querySelector("#efx-ok"); if (ok) ok.onclick = () => acc(async () => { await api.efectos(id, [...elegidos]); caja.remove(); aviso(elegidos.size ? "Listo: EnClips va a usar esos efectos." : "Sin efectos para este video."); await cargar(); });
    const no = caja.querySelector("#efx-no"); if (no) no.onclick = () => { elegidos.clear(); pintar(); };
  };
  pintar(); caja.onclick = (e) => { if (e.target === caja) caja.remove(); }; document.body.appendChild(caja);
}
// Galeria en movimiento (2026-12-17): todas las variaciones reproduciendose a la vez, con su nombre abajo.
// Solo suenan (se reproducen) las que se ven en pantalla, hasta 18 a la vez, para no trabar la compu.
let modoGaleria = false, OBS_GAL = null;
function galeriaEstilos(c, lista) {
  const ok = new Set(S.permitidos), vs = lista.flatMap((e) => e.variantes.filter((v) => v.formato !== "h").map((v) => ({ e, v })));
  c.innerHTML = `<h1>Galeria en movimiento</h1><button class="s chico" id="modo-gal" style="float:right">&#9638; Volver al catalogo</button><p class="sub">${vs.length} variaciones verticales en movimiento. Toca una para verla grande y elegirla.</p>${chipsEstilos()}
    <div class="galeria">${vs.map(({ e, v }) => `<figure class="gal-it ${ok.has(v.id) ? "" : "bloq"}" data-grande="${e.id}"><video class="gv" poster="estilos/${v.img}" data-vid="estilos/vid/${v.id}.mp4" muted loop playsinline preload="none"></video><figcaption><i class="${e.nuevo ? "nuevo" : ""}"></i>${esc(e.nombre)} <span>${esc(v.nombre || "")}</span></figcaption></figure>`).join("")}</div>`;
  c.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { filtroEst = b.dataset.cat; estilos(c); }));
  c.querySelectorAll("[data-grande]").forEach((b) => (b.onclick = () => verGrande(b.dataset.grande)));
  $("#modo-gal").onclick = () => { modoGaleria = false; estilos(c); };
  if (OBS_GAL) OBS_GAL.disconnect();
  const vivos = new Set();
  OBS_GAL = new IntersectionObserver((es) => es.forEach((x) => { const v = x.target;
    if (x.isIntersecting) { if (vivos.size >= 18) { const a = vivos.values().next().value; a.pause(); vivos.delete(a); } if (!v.getAttribute("src")) v.src = v.dataset.vid; vivos.add(v); v.play().catch(() => {}); }
    else { v.pause(); vivos.delete(v); } }), { threshold: 0.2 });
  c.querySelectorAll("video.gv").forEach((v) => { v.onerror = () => v.removeAttribute("src"); OBS_GAL.observe(v); });
}

/* ---------- MARCA ---------- */
document.addEventListener("click", (e) => { const bf = e.target.closest("#subir-fuente"); if (!bf) return; const mid = bf.dataset.mid || "principal"; acc(async () => { const l = await api.fuentesSubir(mid); if (mid === "principal") S.fuentesPropias = l; for (const x of S.marcas || []) if (x.id === mid) x.fuentesPropias = l; aviso(l.length ? `Listo: tenes ${l.length} fuente${l.length > 1 ? "s" : ""} tuya${l.length > 1 ? "s" : ""}. Elegila en la lista.` : "No se cargo ninguna fuente."); pintar(); if (!$("#tutorial").classList.contains("oculto")) pintarTutorial(); }); });
function formMarca(m, mid) {
  m = m || {}; const col = m.colores || {}, fu = m.fuentes || {};
  const f = (k, d) => { const v = (col[k[0]] || d).toUpperCase(); return `<label>${k[1]}<span class="hex"><input type="color" data-pick="${k[0]}" value="${v}"><input class="hexin" data-c="${k[0]}" value="${v}" maxlength="7" placeholder="#RRGGBB" spellcheck="false"></span></label>`; };
  const OPC = [...((m.fuentesPropias || (S.marcas || []).filter((x) => x.id === mid).map((x) => x.fuentesPropias)[0] || S.fuentesPropias) || []).map((x) => [x.valor, x.nombre + " (tuya)"]), ...FUENTES.map((x) => [x, x])];
  const sf = (k, n, d) => `<label>${n}<select data-f="${k}">${OPC.map(([v, t]) => `<option value="${esc(v)}" ${(fu[k] || d) === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
  return `<div class="fila" style="align-items:flex-end;margin-bottom:16px"><label style="flex:1">Armala sola desde tu pagina<input id="marca-web" placeholder="Pega el link de tu web, ej: tumarca.com" value="${esc(m.web || "")}"></label><button class="b" id="marca-web-ir" type="button">&#10024; Armar mi marca</button></div><p class="sub" id="marca-web-info" style="font-size:12.5px;margin:-8px 0 16px">Lee las letras y los colores de tu pagina y arma la marca. Despues la podes retocar.</p>
  <div class="fila" style="align-items:flex-end">${f(["fondo", "Fondo"], "#0A0A0F")}${f(["texto", "Texto"], "#F4F4F5")}${f(["acento", "Acento"], "#4ADE80")}${f(["acento2", "Acento 2"], "#86EFAC")}</div>
  <div class="fila" style="margin-top:14px">${sf("titulos", "Letra de titulos", "Space Grotesk")}${sf("textos", "Letra de textos", "Inter")}${sf("destacado", "Letra destacada", "Space Grotesk")}<label>&nbsp;<button class="s" id="subir-fuente" data-mid="${esc(mid || m.id || "principal")}" type="button">+ Subir mis fuentes</button></label></div>
  <div class="fila" style="margin-top:14px"><label>Tu usuario (opcional)<input id="usuario" placeholder="@tuusuario" value="${esc(m.usuario || "")}"></label><label>Logo (opcional)<button class="s" id="logo">${m.logo ? "Cambiar logo" : "Elegir logo"}</button></label></div><div style="margin-top:18px"><button class="b" id="guardar-marca">Guardar mi marca</button></div>`;
}
function normHex(x) { let v = String(x).trim().replace(/^#?/, "#").toUpperCase(); if (/^#[0-9A-F]{3}$/.test(v)) v = "#" + [...v.slice(1)].map((y) => y + y).join(""); return /^#[0-9A-F]{6}$/.test(v) ? v : null; }
let logoRuta = null, marcaVista = "principal";
function ligarMarca(c, despues, marcaId) {
  c.querySelectorAll("[data-pick]").forEach((p) => { const t = c.querySelector(`[data-c="${p.dataset.pick}"]`); p.oninput = () => { t.value = p.value.toUpperCase(); t.classList.remove("malo"); }; t.oninput = () => { const v = normHex(t.value), ok = !!v; t.classList.toggle("malo", !ok); if (ok) p.value = v; }; });
  ($("#logo", c) || {}).onclick = () => acc(async () => { const r = await api.elegirArchivo("logo"); if (r) { logoRuta = r; $("#logo", c).textContent = "Logo: " + r.split(/[\\/]/).pop(); } });
  const web = $("#marca-web-ir", c); if (web) web.onclick = () => acc(async () => {
    const url = $("#marca-web", c).value.trim(); if (!url) return aviso("Pega el link de tu pagina.", true);
    const info = $("#marca-web-info", c); web.disabled = true; info.innerHTML = '<span class="spin"></span>Leyendo tu pagina y armando tu marca (tarda menos de un minuto)...';
    try {
      const r = await api.marcaDesdeWeb(url);
      await api.marca({ colores: r.colores, fuentes: r.fuentes, usuario: $("#usuario", c).value.trim(), logoRuta, web: r.web, marcaId: marcaId || "principal" }); logoRuta = null;
      aviso("Listo: armamos tu marca con tu pagina" + (r.fuentesPagina && r.fuentesPagina.length ? " (letras parecidas a " + r.fuentesPagina.slice(0, 2).join(" y ") + ")" : "") + ". Se usa en tus videos."); await cargar(); despues && despues();
    } catch (e) { web.disabled = false; info.textContent = "Lee las letras y los colores de tu pagina y arma la marca. Despues la podes retocar."; throw e; }
  });
  ($("#guardar-marca", c) || {}).onclick = () => acc(async () => {
    const colores = {}, fuentes = {}; let malo = null; c.querySelectorAll("[data-c]").forEach((i) => { const v = normHex(i.value); if (!v) malo = i.value; colores[i.dataset.c] = v; });
    if (malo !== null) return aviso(`"${malo}" no es un codigo de color. Tiene que ser como #8644F4 (numeral y 6 letras o numeros).`, true); c.querySelectorAll("[data-f]").forEach((i) => (fuentes[i.dataset.f] = i.value));
    await api.marca({ colores, fuentes, usuario: $("#usuario", c).value.trim(), logoRuta, marcaId: marcaId || "principal" }); logoRuta = null; aviso("Marca guardada. Se usa en tus videos."); await cargar(); despues && despues();
  });
}
const varias = () => !!(S.plan && S.plan.cuentas > 1), topeMarcas = () => (S.plan && S.plan.cuentas) || 1;
// marcas (dueno, 2026-12-24): mensual 1; anual y Business Boutique hasta 5
function barraMarcas(ms, act) {
  if (!varias()) return `<div class="tarjeta" style="padding:12px 16px;margin-bottom:14px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span class="sub" style="margin:0">Tu plan incluye 1 marca. Con el plan anual podés guardar hasta 5, cada una con su logo, sus colores y sus letras.</span><button class="s chico" data-anual="1">Ver plan anual</button></div>`;
  const lleno = ms.length >= topeMarcas();
  return `<div class="tabs" style="flex-wrap:wrap">${ms.map((x) => `<button class="tab ${x.id === act ? "act" : ""}" data-m="${x.id}">${esc(x.nombre || x.id)}</button>`).join("")}${lleno ? "" : `<span class="fila" style="gap:8px"><input id="nm" placeholder="Nombre de la marca" maxlength="60" style="width:190px"><button class="s chico" id="nueva">+ Agregar marca</button></span>`}</div><p class="sub" style="font-size:12.5px;margin:-4px 0 14px">${ms.length} de ${topeMarcas()} marcas. Al editar un video elegís con cuál sale.</p>`;
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-anual]")) api.abrirLink(LINKS.mejorar); });
function vMarca(c) {
  const ms = S.marcas || [];
  if (!ms.some((m) => m.id === marcaVista)) marcaVista = "principal";
  const m = ms.find((x) => x.id === marcaVista) || S.marca;
  c.innerHTML = `<h1>Mi marca</h1><p class="sub">Se guarda una sola vez y se usa en todos tus videos.</p>
  ${barraMarcas(ms, marcaVista)}
  <div class="tarjeta">${formMarca(m && m.colores ? m : null, marcaVista)}</div>`;
  ligarMarca(c, () => vMarca(c), marcaVista);
  c.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { marcaVista = b.dataset.m; vMarca(c); }));
  const n = $("#nueva", c); if (n) n.onclick = () => acc(async () => { const nom = $("#nm", c).value.trim(); if (!nom) return aviso("Escribi el nombre de la marca.", true); marcaVista = await api.marcaNueva(nom); await cargar(); vMarca(c); });
}

/* ---------- IDEAS ---------- */
/* ---------- Mostrar lo que escribe Claude (markdown) lindo para el cliente ---------- */
function mdLinea(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<span class=\"md-c\">$1</span>")
    .replace(/\[PENDIENTE:?([^\]]*)\]/g, '<span class="md-pend">Falta: $1</span>');
}
function mdHtml(md) {
  const L = String(md || "").replace(/\r/g, "").split("\n"), out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^\s*\|.*\|\s*$/.test(l)) { // tabla -> filas tipo tarjeta
      const filas = []; while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) { if (!/^\s*\|[\s:|-]+\|\s*$/.test(L[i])) filas.push(L[i].trim().slice(1, -1).split("|").map((x) => x.trim())); i++; }
      const [cab, ...cuerpo] = filas;
      out.push(`<div class="md-tabla">${cuerpo.map((f) => `<div class="md-fila">${f.map((x, k) => `<div><span>${esc(cab[k] || "")}</span>${mdLinea(x)}</div>`).join("")}</div>`).join("")}</div>`);
      continue;
    }
    if (/^#{3,6}\s/.test(l)) out.push(`<h4>${mdLinea(l.replace(/^#+\s*/, ""))}</h4>`);
    else if (/^\s*[-*]\s+/.test(l)) { const it = []; while (i < L.length && /^\s*[-*]\s+/.test(L[i])) it.push(`<li>${mdLinea(L[i++].replace(/^\s*[-*]\s+/, ""))}</li>`); out.push(`<ul>${it.join("")}</ul>`); continue; }
    else if (/^\s*\d+[.)]\s+/.test(l)) { const it = []; while (i < L.length && /^\s*\d+[.)]\s+/.test(L[i])) it.push(`<li>${mdLinea(L[i++].replace(/^\s*\d+[.)]\s+/, ""))}</li>`); out.push(`<ol>${it.join("")}</ol>`); continue; }
    else if (/^\s*>/.test(l)) out.push(`<blockquote>${mdLinea(l.replace(/^\s*>\s?/, ""))}</blockquote>`);
    else if (/^\s*(---|\*\*\*)\s*$/.test(l) || !l.trim()) { /* nada */ }
    else out.push(`<p>${mdLinea(l)}</p>`);
    i++;
  }
  return out.join("");
}
// Un OUTPUT = titulo + resumen + cada "## seccion" como tarjeta que se abre y se cierra
function tarjetaSalida(t, n) {
  const txt = String(t.texto || "").replace(/\r/g, "").replace(/^\s*(Fuente|Fuentes|Skills? usadas?)\s*:.*$/gim, "").replace(/\s*\((?:[a-z0-9]+-)+[a-z0-9]+\)/g, "").replace(/^.*\b(WIKI|RAW|OUTPUTS)\/.*$/gm, "").replace(/^##\s*(Qu[eé] (me )?falta|Huecos|Los 3 (mayores )?huecos|Lo que falta)[\s\S]*?(?=^##\s|(?![\s\S]))/gim, "");
  const titulo = (txt.match(/^#\s+(.+)$/m) || [, t.archivo])[1];
  const partes = txt.replace(/^#\s+.+$/m, "").split(/^##\s+/m);
  const intro = partes.shift() || "", secciones = partes.map((p) => { const [h, ...r] = p.split("\n"); return { h: h.trim(), cuerpo: r.join("\n") }; });
  const fecha = (t.archivo.match(/^(\d{4})-(\d{2})-(\d{2})/) || []).slice(1).reverse().join("/");
  return `<div class="tarjeta salida ${n === 0 ? "abierta" : ""}"><div class="salida-cab" data-tog><div><span class="sub" style="margin:0;font-size:12px">${fecha}</span><h3>${mdLinea(titulo)}</h3></div><button class="s chico">${n === 0 ? "Cerrar" : "Ver"}</button></div>
    <div class="salida-cuerpo"><div class="md">${mdHtml(intro)}</div>${secciones.map((s) => `<details class="seccion"><summary>${mdLinea(s.h)}</summary><div class="md">${mdHtml(s.cuerpo)}</div></details>`).join("")}
    <div class="fila" style="margin-top:12px"><button class="s chico" data-copiar>Copiar todo</button></div></div></div>`;
}
function ligarSalidas(c, lista) {
  c.querySelectorAll(".salida").forEach((el, k) => {
    el.querySelector("[data-tog]").onclick = () => { el.classList.toggle("abierta"); el.querySelector(".salida-cab button").textContent = el.classList.contains("abierta") ? "Cerrar" : "Ver"; };
    el.querySelector("[data-copiar]").onclick = () => { navigator.clipboard.writeText(String(lista[k].texto).replace(/\*\*/g, "")); aviso("Copiado."); };
  });
}

let refVideo = null; // video de referencia soltado en la pantalla de ideas de Instagram
function ideas(c, red) {
  const pro = puede("ideas"), ag = (S.agenteCola || {}).ideas, yt = red === "youtube", cb = S.cerebro || {};
  const titulo = yt ? "YouTube: titulo, guion y portada" : "Instagram: ideas para Reels";
  if (!pro) { c.innerHTML = `<h1>${titulo}</h1><p class="sub">Tu propio cerebro de marca: te conoce, habla como vos y te da ideas, guiones y ganchos listos para grabar.</p><div class="tarjeta muestra"><div class="borroso"><h3>5 ideas de Reels para esta semana</h3><p>1. El error que cometen todos al empezar...</p><p>2. Lo que nadie te dice de...</p><p>3. Hice esto 30 dias y...</p></div><div class="sobre-borroso">${bloqBtn("Desbloquear mis ideas", "pro", "Ideas, guiones y ganchos", "b")}</div></div>`; return; }
  const trabajando = ag && ag.estado === "trabajando";
  const vivo = trabajando ? `<div class="tarjeta"><span class="spin"></span>${esc((ag.vivo || []).slice(-1)[0] || "Pensando...")}</div>` : "";
  if (!cb.listo) {
    if (trabajando) { c.innerHTML = `<h1>Armando tu cerebro</h1><p class="sub">Claude esta leyendo tus respuestas y tus links para aprender como hablas. Tarda unos minutos.</p>${vivo}`; return; }
    const P = [["negocio", "Que haces y que vendes?", "Ej: soy coach de habitos, vendo un programa de 8 semanas"], ["cliente", "A quien le vendes?", "Ej: mujeres de 30 a 45 que trabajan y no tienen tiempo para ellas"], ["resultado", "Que resultado le das?", "Ej: que en 2 meses tengan una rutina que sostienen sola"], ["dolores", "Que le duele o le frena a tu cliente?", "Ej: arranca y abandona, siente culpa, no sabe por donde empezar"], ["tono", "Como hablas en tus videos?", "Ej: cercano, con humor, directo, uso mucho 'mira' y 'posta'"], ["temas", "De que te gusta hablar?", "Ej: habitos, mentalidad, mi historia, errores comunes"], ["evitar", "Que NO queres decir o mostrar nunca?", "Ej: no prometo resultados en dias, no hablo de politica"], ["links", "Links de tu marca (Instagram, YouTube, web)", "Pega uno por linea"]];
    c.innerHTML = `<h1>Primero, conoceme</h1><p class="sub">Una sola vez. Con esto EnClips arma tu cerebro: guarda como hablas, a quien le hablas y que vendes, y nunca se lo olvida. Cada idea, guion o portada sale de ahi.</p>
    <div class="tarjeta entrevista">${P.map(([k, p, ej]) => `<label class="preg"><b>${p}</b><textarea class="notas" data-r="${k}" rows="2" placeholder="${esc(ej)}"></textarea></label>`).join("")}
    <div class="fila" style="margin-top:6px"><button class="b" id="armar">Armar mi cerebro</button><span class="sub" style="font-size:13px">Podes dejar preguntas vacias.</span></div></div>`;
    ($("#armar", c) || {}).onclick = () => acc(async () => { const r = {}; c.querySelectorAll("[data-r]").forEach((x) => (r[x.dataset.r] = x.value)); if (!r.negocio.trim()) return aviso("Contanos al menos que haces.", true); await api.cerebro("armar", { respuestas: r }); await refrescar(true); pintar(); });
    return;
  }
  const mios = (cb.salidas || []).filter((x) => x.red === red);
  const q = cb.cotizacion, cotiz = q && q.estado === "esperando_ok" ? `<div class="tarjeta"><h3>${esc(q.titulo || "Imagenes")}</h3><p class="sub" style="margin:4px 0 12px">${q.n} imagenes, aprox ${q.por_imagen_usd} USD cada una${q.estimado ? " (estimado)" : ""}. Total aprox ${q.total_usd} USD de tu saldo de ApiMart. No se gasta nada hasta que aprietes.</p><div class="fila"><button class="b" id="genimg">Generar (aprox ${q.total_usd} USD)</button><button class="s" id="noimg">No, gracias</button></div></div>` : q && q.estado === "generando" ? `<div class="tarjeta"><span class="spin"></span>Generando imagenes...</div>` : "";
  const atajos = yt ? ["5 ideas de video", "Un guion sobre...", "Titulo y portada para...", "21 ganchos para: ...", "Puntua este gancho: ..."] : ["5 ideas de Reels", "Plan de la semana", "Un guion sobre...", "21 ganchos para: ...", "Puntua este gancho: ...", "Adapta este reel: ..."];
  c.innerHTML = `<div class="cab"><h1>${titulo}</h1><button class="s chico" id="rehacer">Rehacer la entrevista</button></div><p class="sub">Pedile lo que quieras. Responde con lo que sabe de tu marca y lo guarda.</p>
  <div class="tarjeta"><textarea class="notas" id="pedido" rows="2" placeholder="${yt ? "Ej: un guion de 10 minutos sobre los 3 errores de mis clientes" : "Ej: 5 ideas de Reels para esta semana"}" ${trabajando ? "disabled" : ""}></textarea>
   <div class="chips" style="margin:10px 0">${atajos.map((x) => `<button class="chip" data-at="${esc(x)}">${esc(x)}</button>`).join("")}</div>
   <div class="fila"><button class="b" id="pedir" ${trabajando ? "disabled" : ""}>Pedir</button>${ag && ag.estado === "error" ? `<span class="pill mal">${esc(ag.motivo || "No salio")}</span>` : ""}</div>${yt ? "" : `<div id="zref" style="margin-top:10px;padding:12px;border:1px dashed #888;border-radius:10px;font-size:13px">${refVideo ? `Video de referencia: ${esc(refVideo.split(/[\\/]/).pop())} <button class="s chico" id="zrefx">Quitar</button>` : "Solta aca un video de referencia (opcional): Claude lo mira y lo usa para tu pedido."}</div>`}</div>${cotiz}${vivo}
  ${mios.length ? mios.map(tarjetaSalida).join("") : `<div class="tarjeta sub">Todavia no pediste nada.</div>`}
  ${yt ? `<div class="tarjeta"><h3>Portada con ApiMart</h3><p class="sub" style="margin:4px 0 12px">Usa TU clave de ApiMart. Se guarda en esta compu.</p><div class="fila"><input id="ak" type="password" placeholder="${S.config.tieneApimart ? "Clave guardada" : "Pega tu clave"}" style="width:300px"><button class="s" id="gak">Guardar clave</button></div></div>` : ""}`;
  ligarSalidas(c, mios);
  ($("#rehacer", c) || {}).onclick = () => acc(async () => { if (!confirm("Seguro? Vas a contestar la entrevista de nuevo y tu cerebro se arma desde cero (el anterior se guarda aparte).")) return; await api.cerebroReiniciar(); await cargar(); pintar(); });
  c.querySelectorAll("[data-at]").forEach((b) => (b.onclick = () => { const x = $("#pedido", c); x.value = b.dataset.at.replace(/\.\.\.$/, " ").replace(/: \.\.\.$/, ": "); x.focus(); }));
  const g = $("#gak", c); if (g) g.onclick = () => acc(async () => { await api.apimart($("#ak").value.trim()); aviso("Clave guardada en esta compu."); await cargar(); });
  const zr = $("#zref", c); if (zr) { zr.ondragover = (e) => e.preventDefault(); zr.ondrop = (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { refVideo = api.rutaDe(f); pintar(); } }; const zx = $("#zrefx", c); if (zx) zx.onclick = () => { refVideo = null; pintar(); }; }
  const gi = $("#genimg", c); if (gi) gi.onclick = () => acc(async () => { const r = await api.generarImagenes(); aviso(`Listo: ${r.hechos.length} imagenes${r.errores.length ? ", " + r.errores.length + " fallaron" : ""}.`, !!r.errores.length); await refrescar(true); pintar(); });
  const ni = $("#noimg", c); if (ni) ni.onclick = () => acc(async () => { await api.descartarImagenes(); await refrescar(true); pintar(); });
  ($("#pedir", c) || {}).onclick = () => acc(async () => { const t = $("#pedido", c).value; await api.cerebro("pedido", { red, pedido: refVideo && !yt ? t + "\nVideo de referencia: " + refVideo : t }); refVideo = null; await refrescar(true); pintar(); });
}

/* ---------- CLAUDE ---------- */
let instalando = false, entrando = false, probando = null;
function bloqueClaude(c, redo) {
  const a = S.agente || {};
  let cuerpo;
  if (!a.instalado) cuerpo = `<p class="sub" style="margin:6px 0 12px">EnClips usa Claude Code, la herramienta oficial de Claude, con TU plan (Pro o Max). Se instala una vez, sin ventanas.</p><div class="fila"><button class="b" id="cl-inst" ${instalando ? "disabled" : ""}>${instalando ? "Instalando..." : "Instalar Claude Code"}</button></div><div class="log ${instalando ? "" : "oculto"}" id="log"></div>`;
  else if (!a.logueado) cuerpo = `<p class="sub" style="margin:6px 0 12px">Claude Code esta instalado. Falta iniciar sesion con tu cuenta de Claude. Se abre el navegador, aprobas, y EnClips vuelve solo.</p><div class="fila"><button class="b" id="cl-login" ${entrando ? "disabled" : ""}>${entrando ? "Esperando que apruebes en el navegador..." : "Iniciar sesion"}</button><button class="s" id="cl-ver">Ya inicie sesion, verificar</button></div><div class="log oculto" id="log"></div>`;
  else cuerpo = `<p class="sub" style="margin:6px 0 12px">Conectado${a.email ? " como <b>" + esc(a.email) + "</b>" : ""}. Claude trabaja en segundo plano con tu plan, sin que veas ninguna terminal.</p><div class="fila"><button class="s" id="cl-prob">${probando === "..." ? "Probando..." : "Probar conexion"}</button>${probando && probando !== "..." ? `<span class="pill ${probando.ok ? "ok" : "mal"}">${probando.ok ? "Claude respondio bien" : esc(probando.motivo || "No respondio")}</span>` : ""}</div>`;
  c.innerHTML = `<div class="cab"><div><h3>Claude en EnClips</h3><span class="sub" style="margin:0;font-size:13px">${a.instalado ? (a.version || "Claude Code instalado") : "Claude Code no esta instalado"}</span></div><span class="pill ${claudeOk() ? "ok" : "av"}">${claudeOk() ? "Conectado" : a.instalado ? "Falta iniciar sesion" : "Falta instalar"}</span></div>${cuerpo}`;
  const i = $("#cl-inst", c); if (i) i.onclick = () => acc(async () => { instalando = true; redo(); const r = await api.claudeInstalar(); instalando = false; await cargar(); menu(); redo(); if (!r.instalado) aviso("No pude instalar. Revisa tu conexion y proba de nuevo.", true); else aviso("Claude Code instalado."); });
  const l = $("#cl-login", c); if (l) l.onclick = () => acc(async () => { entrando = true; redo(); const r = await api.claudeLogin(); entrando = false; await cargar(); menu(); redo(); aviso(r.ok ? "Sesion iniciada." : (r.motivo || "No se completo."), !r.ok); });
  const v = $("#cl-ver", c); if (v) v.onclick = () => acc(async () => { await api.claudeEstado(true); await cargar(); menu(); redo(); });
  const p = $("#cl-prob", c); if (p) p.onclick = () => acc(async () => { probando = "..."; redo(); probando = await api.claudeProbar(); redo(); });
}
function vClaude(c) {
  const k = S.claude; c.innerHTML = `<h1>Claude</h1><p class="sub">Claude mira tus videos y arma la edicion. Todo pasa adentro de EnClips.</p><div class="tarjeta" id="bc"></div>
`;
  const redo = () => bloqueClaude($("#bc", c), redo); redo();
}

/* ---------- MIS VIDEOS: crudos y editados adentro de la app ---------- */
// Medidor (2026-12-17): cuanto produce EnClips, medido con los tiempos reales de cada edicion (inicio y fin).
function medidorHTML() {
  const hechos = S.trabajos.filter((t) => t.t_inicio && t.t_fin && t.t_fin > t.t_inicio && t.estado === "terminado");
  if (!hechos.length) return "";
  const min = (ms) => { const m = ms / 60000; return m < 60 ? Math.max(1, Math.round(m)) + " min" : (m / 60).toFixed(1).replace(".", ",") + " h"; };
  const dur = hechos.map((t) => t.t_fin - t.t_inicio), total = dur.reduce((a, b) => a + b, 0), semana = Date.now() - 7 * 864e5;
  const vers = S.trabajos.reduce((a, t) => a + (t.cantidad_versiones || 0), 0), clips = S.trabajos.filter((t) => t.de_clips).length;
  const porHora = (hechos.length / (total / 36e5)).toFixed(1).replace(".", ",");
  const caja = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  return `<div class="tarjeta medidor"><h3>&#9201; Medidor de EnClips</h3><div class="med-grid">${caja(hechos.length, "videos editados")}${caja(hechos.filter((t) => t.t_fin > semana).length, "esta semana")}${caja(min(total / hechos.length), "promedio por video")}${caja(min(Math.min(...dur)), "el mas rapido")}${caja(porHora, "videos por hora")}${caja(min(total), "trabajo total de EnClips")}${vers ? caja(vers, "variaciones") : ""}${clips ? caja(clips, "clips sacados") : ""}</div><p class="sub" style="margin:8px 0 0;font-size:12px">Medido con el tiempo real de cada edicion en tu compu, desde que tocaste Editar hasta que quedo listo.</p></div>`;
}
let pestVid = "editados";
async function vVideos(c) {
  const d = await api.misVideos(), cal = (await api.calificaciones().catch(() => ({}))) || {}, l = pestVid === "crudos" ? d.crudos : d.editados, carp = pestVid === "crudos" ? d.carpetaCrudos : d.carpetaEditados;
  const tam = (b) => (b > 1e9 ? (b / 1e9).toFixed(1) + " GB" : Math.round(b / 1e6) + " MB"), fch = (ms) => new Date(ms).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  c.innerHTML = `<h1>Mis videos</h1><p class="sub">Los mismos videos de tus carpetas del Escritorio, aca adentro.</p>${medidorHTML()}
  <div class="chips" style="margin-bottom:16px"><button class="chip ${pestVid === "editados" ? "act" : ""}" data-pv="editados">Editados (${d.editados.length})</button><button class="chip ${pestVid === "crudos" ? "act" : ""}" data-pv="crudos">Crudos (${d.crudos.length})</button>${carp ? `<button class="s chico" data-carp="${esc(carp)}" style="margin-left:auto">Abrir la carpeta</button>` : ""}</div>
  ${l.length ? `<div class="vid-grid">${l.map((v) => `<div class="vid-tarj"><video src="${furl(v.ruta)}#t=1" preload="metadata" muted playsinline class="vt"></video><div class="vid-cuerpo"><b title="${esc(v.nombre)}">${esc(v.nombre.replace(/\.\w+$/, ""))}</b><span class="sub" style="font-size:12px;margin:0">${fch(v.fecha)} &middot; ${tam(v.peso)}${v.version ? " &middot; version" : ""}${v.sinMusica ? " &middot; sin musica" : ""}</span>
    ${pestVid === "editados" ? califHtml(v.ruta, cal) : ""}
    <div class="fila" style="gap:6px;margin-top:8px">${pestVid === "editados" ? (puede("redes") ? `<button class="s chico" data-pub="${esc(v.ruta)}">Publicar</button>` : bloqBtn("Publicar", "inicial", "Publicar en tus redes", "s chico")) : ""}<button class="ico" title="Ver en la carpeta" data-ver="${esc(v.ruta)}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></button></div></div></div>`).join("")}</div>`
    : `<div class="tarjeta"><p class="sub" style="margin:0">${pestVid === "crudos" ? "Todavia no hay videos crudos. Suelta uno en Inicio." : "Todavia no hay videos editados."}</p></div>`}`;
  c.querySelectorAll("[data-pv]").forEach((b) => (b.onclick = () => { pestVid = b.dataset.pv; vVideos(c); }));
  c.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => api.abrir(b.dataset.ver)));
  c.querySelectorAll("[data-carp]").forEach((b) => (b.onclick = () => api.abrirCarpeta(b.dataset.carp)));
  ligarCalif(c, () => vVideos(c));
  c.querySelectorAll("[data-pub]").forEach((b) => (b.onclick = () => { pubSel = b.dataset.pub; ir("publicar"); }));
}

/* ---------- CALIFICAR CADA VIDEO EDITADO (estrellas + nota) ---------- */
const claveRuta = (r) => String(r).replace(/\//g, "\\").toLowerCase();
function califHtml(ruta, cal) {
  const x = cal[claveRuta(ruta)] || Object.entries(cal).find(([k]) => k.endsWith(claveRuta(ruta).split("\\").pop()))?.[1];
  if (x) return `<div class="calif hecha"><span class="mini-est">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= x.estrellas ? "on" : ""}">&#9733;</i>`).join("")}</span><span class="sub" style="font-size:12px;margin:0">Gracias por calificar</span><button class="s chico" data-calif="${esc(ruta)}">Cambiar</button></div>`;
  return `<div class="calif"><span class="sub" style="font-size:12px;margin:0">Que te parecio esta edicion?</span><span class="mini-est">${[1, 2, 3, 4, 5].map((n) => `<button data-calif="${esc(ruta)}" data-en="${n}">&#9733;</button>`).join("")}</span></div>`;
}
function ligarCalif(c, despues) {
  c.querySelectorAll("[data-calif]").forEach((b) => (b.onclick = () => abrirCalif(b.dataset.calif, +b.dataset.en || 0, despues)));
}
function abrirCalif(ruta, ini, despues) {
  let n = ini;
  const fondo = document.createElement("div"); fondo.className = "calif-fondo";
  const pinta = () => {
    fondo.innerHTML = `<div class="tarjeta calif-caja"><h2 style="margin:0 0 4px">Califica esta edicion</h2><p class="sub" style="margin:0 0 12px">EnClips esta en fase beta: tus estrellas y tu nota nos ayudan a mejorar las ediciones mucho mas rapido.</p>
    <div class="estrellas">${[1, 2, 3, 4, 5].map((k) => `<button class="estrella ${k <= n ? "on" : ""}" data-k="${k}">&#9733;</button>`).join("")}</div>
    <textarea class="notas" id="cnota" rows="4" placeholder="${n && n <= 3 ? "Que no te gusto? (ej.: tapa la cara, un corte brusco en el segundo 12, el texto muy chico)" : "Que te gusto o que cambiarias?"}" style="margin-top:10px">${esc(fondo.dataset.nota || "")}</textarea>
    <label class="fila" style="gap:8px;margin-top:10px;font-size:13px;cursor:pointer"><input type="checkbox" id="cperm" ${fondo.dataset.perm === "1" ? "checked" : ""}> Permitir que el equipo de EnClips vea este video para mejorar la edicion</label>
    <div class="fila" style="margin-top:14px;gap:8px"><button class="b" id="cenv">Enviar</button><button class="s" id="ccan">Cancelar</button></div></div>`;
    fondo.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { fondo.dataset.nota = $("#cnota", fondo).value; fondo.dataset.perm = $("#cperm", fondo).checked ? "1" : ""; n = +b.dataset.k; pinta(); }));
    ($("#ccan", fondo) || {}).onclick = () => fondo.remove();
    ($("#cenv", fondo) || {}).onclick = () => acc(async () => {
      if (!n) return aviso("Elegi de 1 a 5 estrellas.", true);
      const btn = $("#cenv", fondo); btn.disabled = true; btn.textContent = "Enviando...";
      await api.calificar({ ruta, estrellas: n, nota: $("#cnota", fondo).value.trim(), permitir: $("#cperm", fondo).checked });
      fondo.remove(); aviso("Gracias! Lo usamos para mejorar las ediciones."); despues && despues();
    });
  };
  fondo.onclick = (e) => { if (e.target === fondo) fondo.remove(); };
  document.body.appendChild(fondo); pinta();
}

/* ---------- MI COMPU: recomendacion segun memoria, procesador y placa ---------- */
const HW = () => { try { return JSON.parse(localStorage.hw || "{}"); } catch { return {}; } };
function recoCompu(h) {
  const ram = +h.ram || 8, cpu = h.cpu || "basico", gpu = h.gpu || "integrada";
  const fuerte = cpu !== "basico" && gpu === "dedicada";
  let par = 1, vers = 2, largo = "hasta 1 minuto", nota = "Cerra las otras apps (Chrome, Zoom) mientras edita.";
  if (ram <= 4) { vers = 0; largo = "hasta 30 segundos"; nota = "Con 4 GB puede andar muy lento o cortarse. Lo ideal son 8 GB o mas."; }
  else if (ram <= 8) { vers = cpu === "basico" ? 2 : 3; largo = cpu === "basico" ? "hasta 1 minuto" : "hasta 3 minutos"; }
  else if (ram <= 16) { vers = 5; largo = "hasta 10 minutos"; par = fuerte ? 2 : 1; nota = fuerte ? "Tu compu aguanta 2 videos a la vez." : "Podes dejar otras apps abiertas."; }
  else { vers = 5; largo = "sin limite practico"; par = 2; nota = "Tu compu aguanta 2 videos a la vez sin problema."; }
  const min = ram <= 4 ? "10 a 14" : ram <= 8 && cpu === "basico" ? "7 a 9" : ram <= 8 ? "5 a 7" : ram <= 16 ? "4 a 6" : "3 a 4"; // estimado: Claude ~1,5 min fijo + armado ~6 min por minuto de video en 8 GB i3
  return { par, vers, largo, nota, min };
}
async function medirCompu(aplicar) {
  const d = await api.detectarCompu(); localStorage.hw = JSON.stringify({ ...d, medida: Date.now() }); const r = recoCompu(d);
  if (aplicar) { await api.paralelo(r.par); op.versiones = Math.min(r.vers, (S.plan || {}).versiones || 0); }
  return d;
}
const NOM_CPU = { basico: "Basico", medio: "Medio", alto: "Alto" };
async function vCompu(c, enTut) {
  if (!HW().medida) { c.innerHTML = `<h1>${enTut ? "Tu compu" : "Mi compu"}</h1><div class="tarjeta probando"><span class="spin"></span><div><b>Probando tu compu...</b><p class="sub" style="margin:4px 0 0">Medimos la memoria, el procesador y la placa de video para que EnClips se acomode solo. No tenes que hacer nada.</p></div></div>`;
    try { await medirCompu(true); await cargar(); } catch (e) { localStorage.hw = JSON.stringify({ medida: Date.now(), ram: 8, cpu: "basico", gpu: "integrada" }); } return vCompu(c, enTut); }
  const h = HW(), r = recoCompu(h), modoR = ((S.config || {}).rendimiento) || "equilibrado";
  c.innerHTML = `<h1>${enTut ? "Tu compu" : "Mi compu"}</h1><p class="sub">EnClips midio tu compu solo y se acomodo a ella.</p>
  <div class="tarjeta"><h3>Lo que encontramos</h3><ul class="lista" style="margin-top:10px">
   <li><span>Memoria</span><b>${h.ramReal || h.ram} GB</b></li><li><span>Procesador</span><b>${esc(h.modelo || NOM_CPU[h.cpu] || "")} ${h.modelo ? "(" + (NOM_CPU[h.cpu] || "") + ")" : ""}</b></li><li><span>Placa de video</span><b>${esc((h.gpus || []).join(", ") || (h.gpu === "dedicada" ? "Dedicada" : "Integrada"))}</b></li></ul></div>
  <div class="tarjeta"><h3>Como va a trabajar EnClips</h3><ul class="lista" style="margin-top:10px">
   <li><span>Variaciones por video</span><b>${r.vers ? "hasta " + r.vers : "ninguna"}</b></li></ul></div>
  <div class="tarjeta"><h3>Videos que se editan a la vez</h3><p class="sub" style="margin:6px 0 12px">Cuantos videos edita EnClips al mismo tiempo. Mas videos a la vez = el pack sale antes, pero usa mas la compu.</p>
   <div class="fila">${[2, 3, 4].map((n) => `<button class="${Math.max(2, S.config.paralelo || 2) === n ? "b" : "s"}" data-par="${n}">${n} a la vez</button>`).join(" ")}</div></div>
  <div class="tarjeta"><h3>Rendimiento</h3><p class="sub" style="margin:6px 0 12px">Elegí cuánto de tu compu usa EnClips mientras edita. La calidad del video es la misma en los dos.</p>
   <div class="fila" style="gap:10px;flex-wrap:wrap">
    <button class="${modoR === "equilibrado" ? "b" : "s"}" data-rend="equilibrado">Equilibrado</button>
    <button class="${modoR === "maximo" ? "b" : "s"}" data-rend="maximo">Máximo rendimiento</button></div>
   <p class="sub" style="margin:12px 0 0">${modoR === "maximo"
     ? "<b>Máximo rendimiento activo.</b> EnClips usa todo el procesador y tiene prioridad sobre el resto de la compu: edita mucho más rápido, pero mientras edita la compu puede ir lenta, el ventilador sonar más y la batería durar menos. Ideal para dejarlo editando y no usar la compu. Conviene enchufar la notebook."
     : "<b>Equilibrado.</b> EnClips usa casi todo el procesador pero deja un poco libre para que puedas seguir usando la compu mientras edita."}</p></div>`;
  const nc = await api.nocheConfig() || {};
  c.insertAdjacentHTML("beforeend", `<div class="tarjeta"><h3>Editor de noche</h3><p class="sub" style="margin:6px 0 12px">Los videos que programas se editan solos a esta hora. En modo dedicado EnClips usa toda la memoria y el procesador, no deja que la compu se duerma y piensa cada edicion con mas tiempo: el resultado es mejor que editar apurado. Deja la compu enchufada, con EnClips abierto y el resto de los programas cerrados.</p>
   <div class="fila" style="gap:12px;flex-wrap:wrap;align-items:center"><label>Hora <input type="time" id="n-hora" value="${esc(nc.hora || "01:00")}"></label>
   <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="n-ded" ${nc.dedicado !== false ? "checked" : ""}> Dejar la compu solo para EnClips (maximo rendimiento)</label>
   <button class="b chico" id="n-ok">Guardar</button></div></div>`);
  ($("#n-ok", c) || {}).onclick = () => acc(async () => { await api.nocheConfig({ hora: $("#n-hora", c).value, dedicado: $("#n-ded", c).checked }); NOCHE_C = null; aviso("Listo: el editor de noche arranca a las " + $("#n-hora", c).value + "."); });
  c.querySelectorAll("[data-par]").forEach((b) => (b.onclick = () => acc(async () => { await api.paralelo(+b.dataset.par); await cargar(); aviso("Listo: se editan " + b.dataset.par + " videos a la vez."); vCompu(c, enTut); })));
  c.querySelectorAll("[data-rend]").forEach((b) => (b.onclick = () => acc(async () => { await api.rendimiento(b.dataset.rend); await cargar(); vCompu(c, enTut); })));
  ($("#remedir", c) || {}).onclick = () => acc(async () => { localStorage.hw = "{}"; vCompu(c, enTut); });
}
function vCompuViejo(c, enTut) {
  const h = HW(), r = recoCompu(h), o = (v, n, k) => `<option value="${v}" ${String(h[k] || "") === String(v) ? "selected" : ""}>${n}</option>`;
  c.innerHTML = `<h1>${enTut ? "Tu compu" : "Mi compu"}</h1><p class="sub">Conta que compu tenes y te decimos cuantos videos y variaciones conviene hacer. Lo ves en Configuracion &gt; Sistema &gt; Informacion.</p>
  <div class="tarjeta"><div class="fila" style="align-items:flex-end">
   <label>Memoria (RAM)<select data-hw="ram"><option value="">Elegi</option>${o(4, "4 GB", "ram")}${o(8, "8 GB", "ram")}${o(16, "16 GB", "ram")}${o(32, "32 GB o mas", "ram")}</select></label>
   <label>Procesador<select data-hw="cpu"><option value="">Elegi</option>${o("basico", "Basico (i3, Ryzen 3, Celeron)", "cpu")}${o("medio", "Medio (i5, Ryzen 5, Apple M1/M2)", "cpu")}${o("alto", "Alto (i7, i9, Ryzen 7/9, Apple M3 o mas)", "cpu")}</select></label>
   <label>Placa de video<select data-hw="gpu"><option value="">Elegi</option>${o("integrada", "Integrada (Intel UHD / Iris, Radeon Graphics)", "gpu")}${o("dedicada", "Dedicada (NVIDIA GeForce, AMD Radeon RX)", "gpu")}${o("nose", "No se", "gpu")}</select></label></div></div>
  <div class="tarjeta"><h3>Recomendado para tu compu</h3><ul class="lista" style="margin-top:10px">
   <li><span>Videos a la vez</span><b>${r.par}</b></li><li><span>Variaciones por video</span><b>${r.vers ? "hasta " + r.vers : "ninguna"}</b></li><li><span>Tiempo por video de 1 minuto</span><b>${r.min} minutos</b></li></ul>
   <p class="sub" style="margin:12px 0 14px">${r.nota}</p><button class="b" id="usar">Usar esta recomendacion</button></div>
  <div class="tarjeta"><h3>Videos que se editan a la vez</h3><p class="sub" style="margin:6px 0 12px">Cuantos videos edita EnClips al mismo tiempo. Mas videos a la vez = el pack sale antes, pero usa mas la compu.</p>
   <div class="fila">${[2, 3, 4].map((n) => `<button class="${Math.max(2, S.config.paralelo || 2) === n ? "b" : "s"}" data-par="${n}">${n} a la vez</button>`).join(" ")}</div></div>`;
  c.querySelectorAll("[data-hw]").forEach((s) => (s.onchange = () => { const x = HW(); x[s.dataset.hw] = s.value; localStorage.hw = JSON.stringify(x); vCompu(c, enTut); }));
  c.querySelectorAll("[data-par]").forEach((b) => (b.onclick = () => acc(async () => { await api.paralelo(+b.dataset.par); await cargar(); aviso("Listo: se editan " + b.dataset.par + " videos a la vez."); vCompu(c, enTut); })));
  ($("#usar", c) || {}).onclick = () => acc(async () => { await api.paralelo(Math.max(2, r.par)); op.versiones = Math.min(r.vers, (S.plan || {}).versiones || 0); await cargar(); aviso("Listo: de a " + r.par + " video y " + (r.vers || "ninguna") + " variaciones por defecto."); vCompu(c, enTut); });
}

/* ---------- MI PERFIL ---------- */
function vPerfil(c) {
  const red = (r) => ((S.cuentas || []).find((x) => x.red === r) || {}).nombre || "";
  const p = { ...S.config.perfil }; if (!p.email && S.cuentaEmail) p.email = S.cuentaEmail; if (!p.instagram) p.instagram = red("instagram"); if (!p.youtube) p.youtube = red("youtube");
  const f = (k, n, ph, t = "text") => `<label>${n}<input data-p="${k}" type="${t}" value="${esc(p[k] || "")}" placeholder="${esc(ph)}"></label>`;
  c.innerHTML = `<h1>Mi perfil</h1><p class="sub">Tus datos y tus redes. Los usa la IA para conocerte mejor y para tus ideas.</p>
  <div class="tarjeta"><h3>Vos</h3><div class="grid g2" style="margin-top:12px">${f("nombre", "Nombre", "Como te llamas")}${f("email", "Mail", "tu@mail.com", "email")}${f("rubro", "A que te dedicas", "Ej: coach de habitos, agencia, nutricionista")}</div></div>
  <div class="tarjeta"><h3>Tus redes</h3><div class="grid g2" style="margin-top:12px">${f("instagram", "Instagram", "@tuusuario")}${f("youtube", "YouTube", "@tucanal o link")}${f("tiktok", "TikTok", "@tuusuario")}${f("web", "Web", "https://...")}${f("otras", "Otras (LinkedIn, X...)", "links separados por coma")}</div></div>
  <div class="fila"><button class="b" id="gp">Guardar mi perfil</button></div>`;
  ($("#gp", c) || {}).onclick = () => acc(async () => { const v = {}; c.querySelectorAll("[data-p]").forEach((i) => (v[i.dataset.p] = i.value.trim())); await api.perfil(v); await cargar(); aviso("Perfil guardado."); });
}

/* ---------- SOPORTE ---------- */
const FAQ = [["Mi video tarda mucho", "Un video de 1 minuto tarda entre 5 y 9 minutos en una compu de 8 GB. Cerra Chrome y otras apps mientras edita. En Mi compu ves lo recomendado para la tuya."],
  ["Dice que Claude no esta conectado", "Anda a Ajustes > Claude y toca Iniciar sesion. Necesitas una cuenta de Claude Pro o Max."],
  ["No veo mi video terminado", "Esta en la carpeta Videos editados de tu Escritorio. En la tarjeta del video toca Ver en Videos editados."],
  ["Quiero cambiar algo del video", "En la tarjeta del video toca Pedir un cambio, contale a la IA que queres distinto y lo rehace. Con el plan Pro ademas tenes el panel de edicion para cambiar cada texto o sonido vos mismo, al instante."],
  ["Como paro un video que se esta editando", "En la tarjeta del video toca Parar. Vuelve a la lista para editarlo cuando quieras."]];
function vSoporte(c) {
  c.innerHTML = `<h1>Soporte</h1><p class="sub">Respuestas rapidas a lo mas comun. Tambien podes preguntarle a la IA de EnClips (boton de abajo a la derecha). Si no se resuelve, escribinos y te respondemos por mail.${puede("whatsapp") ? "" : " El soporte por WhatsApp es del plan Pro."}</p>
  ${FAQ.map(([q, r]) => `<details class="tarjeta seccion faq"><summary>${q}</summary><p class="sub" style="margin:8px 0 0">${r}</p></details>`).join("")}
  <div class="tarjeta"><h3>Escribinos</h3><p class="sub" style="margin:4px 0 10px">Contanos que paso. Sumamos automaticamente la variacion de la app y tu plan para ayudarte mas rapido.</p>
  <textarea class="notas" id="sop" rows="4" placeholder="Que estabas haciendo y que paso?"></textarea><div class="fila" style="margin-top:10px"><button class="b" id="env">Enviar a soporte</button></div></div>`;
  ($("#env", c) || {}).onclick = () => acc(async () => { const t = $("#sop", c).value.trim(); if (!t) return aviso("Escribi que paso.", true); await api.mensaje({ tipo: "soporte", texto: t }); $("#sop", c).value = ""; aviso("Recibido. Te respondemos por mail."); });
}

/* ---------- IDEAS Y OPINIONES ---------- */
function vOpiniones(c) {
  let tipo = "idea", puntaje = 0;
  const pintar2 = async () => {
    const ms = (await api.mensajes()).filter((m) => m.tipo !== "soporte");
    c.innerHTML = `<h1>Ideas y opiniones</h1><p class="sub">EnClips esta en fase beta: ayudanos a mejorarlo. Leemos todo y lo que mas se pide se hace primero. Para opinar de una edicion puntual, calificala con estrellas en Mis videos.</p>
    <div class="tarjeta"><h3>Que tan util te resulta EnClips?</h3><div class="estrellas" style="margin:10px 0 4px">${[1, 2, 3, 4, 5].map((n) => `<button class="estrella ${n <= puntaje ? "on" : ""}" data-n="${n}">&#9733;</button>`).join("")}</div></div>
    <div class="tarjeta"><div class="chips" style="margin-bottom:10px">${[["idea", "Tengo una idea"], ["mejora", "Algo para mejorar"], ["error", "Encontre un error"], ["estilo", "Quiero un estilo nuevo"]].map(([k, n]) => `<button class="chip ${tipo === k ? "act" : ""}" data-t="${k}">${n}</button>`).join("")}</div>
    <textarea class="notas" id="op" rows="4" placeholder="Contanos con tus palabras"></textarea><div class="fila" style="margin-top:10px"><button class="b" id="eop">Enviar</button></div></div>
    ${ms.length ? `<h2 style="margin:22px 0 10px">Lo que ya nos mandaste</h2>${ms.slice(0, 10).map((m) => `<div class="tarjeta"><span class="pill">${esc(m.tipo)}</span> <span class="sub" style="font-size:12px">${new Date(m.fecha).toLocaleDateString()}</span><p style="margin:8px 0 0">${esc(m.texto)}</p></div>`).join("")}` : ""}`;
    c.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { puntaje = +b.dataset.n; c.querySelectorAll("[data-n]").forEach((x) => x.classList.toggle("on", +x.dataset.n <= puntaje)); }));
    c.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tipo = b.dataset.t; c.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("act", x === b)); }));
    ($("#eop", c) || {}).onclick = () => acc(async () => { const t = $("#op", c).value.trim(); if (!t && !puntaje) return aviso("Escribi algo o pone las estrellas.", true); await api.mensaje({ tipo, texto: t, puntaje }); aviso("Gracias! Lo recibimos."); puntaje = 0; await pintar2(); });
  };
  pintar2();
}

/* ---------- CUENTAS (Instagram y YouTube) ---------- */
let conectando = null;
let conEst = null, conTimer = null;
function chatIA(e) { // la conversacion de la IA de EnClips mientras conecta
  if (!e) return "";
  const activo = !["listo", "error", "cerrada"].includes(e.fase);
  const msgs = (e.vivo || []).slice(-5).map((t) => `<div class="ia-msg">${esc(t)}</div>`).join("");
  return `<div class="ia-chat"><div class="ia-cab"><span class="ia-av">IA</span><b>IA de EnClips</b></div>${msgs}
    <div class="ia-msg ${e.fase === "error" ? "mal" : e.ok ? "ok" : ""}">${activo ? '<span class="spin"></span>' : e.ok ? "&#10003; " : ""}${esc(e.mensaje || "")}</div>
    ${e.pidePersona ? `<div class="ia-msg te-toca">&#9995; <b>Te toca:</b> ${esc(e.pidePersona)}<br><span class="sub" style="font-size:13px">Hacelo en la ventana que se abrio y despues toca <b>Listo, sigue vos</b> en el cartel amarillo.</span></div>` : ""}</div>`;
}
function seguirConexion(c) {
  clearInterval(conTimer);
  conTimer = setInterval(async () => { const e = await api.conexionEstado(); conEst = e;
    if (vista !== "cuentas" && vista !== "tutorial") return;
    if (!e || ["listo", "error", "cerrada"].includes(e.fase)) { clearInterval(conTimer); await cargar(); if (e && e.ok) aviso(e.mensaje || "Cuenta conectada."); }
    const box = document.querySelector("#contenido"); if (box && vista === "cuentas") vCuentas(box); }, 2000);
}
function vCuentas(c) {
  const cs = S.cuentas.filter((x) => x.via !== "facebook"), lim = S.plan ? S.plan.cuentas : 1, ms = S.marcas || [];
  const ig = cs.filter((x) => x.red === "instagram"), yt = cs.filter((x) => x.red === "youtube"), tt = cs.filter((x) => x.red === "tiktok");
  const e = conEst && conEst.red === "instagram" ? conEst : null, activo = e && !["listo", "error", "cerrada"].includes(e.fase);
  c.innerHTML = `<h1>Instagram, YouTube y TikTok</h1><p class="sub"><b>La IA de EnClips te ayuda a conectar tus cuentas desde cero.</b> Vos solo iniciás sesión y tocás Permitir: la IA hace todo lo demás. Con eso EnClips publica tus videos y te muestra las métricas. Tu plan permite ${lim === 1 ? "1 cuenta por red" : lim + " cuentas de cada red, una por marca"}.</p>
  <div class="tarjeta"><div class="cab"><div><h3>Instagram</h3><span class="sub" style="margin:0;font-size:13px">${ig.length ? "Conectado: " + ig.map((x) => "@" + esc(x.nombre)).join(", ") : "Usa tu Claude (con el conector gratis de Composio). Tarda unos minutos y es una sola vez."}</span></div><span class="pill ${ig.length ? "ok" : "av"}">${ig.length ? "Conectado" : "Falta conectar"}</span></div>
    ${chatIA(e)}
    <div class="fila" style="margin-top:14px">${activo ? `<button class="s" data-concancel="1">Cancelar</button>` : `<button class="b" data-auto="instagram">${e && e.fase === "error" ? "Probar de nuevo" : ig.length ? "Conectar otra cuenta" : "Conectar Instagram con la IA"}</button><button class="s chico" data-directo="instagram" title="Si ya agregaste Composio en tu Claude">Ya tengo Composio en mi Claude</button><button class="s chico" data-pasos="1">Ver paso a paso</button>${e && e.fase === "error" ? `<button class="s chico" id="con-solucionar">Solucionar error</button>` : ""}`}</div></div>
  <div class="tarjeta"><div class="cab"><div><h3>YouTube</h3><span class="sub" style="margin:0;font-size:13px">${yt.length ? "Conectado: " + yt.map((x) => esc(x.nombre)).join(", ") : "Un clic: elegís tu cuenta de Google y tocás Permitir."}</span></div><span class="pill ${yt.length ? "ok" : "av"}">${yt.length ? "Conectado" : "Falta conectar"}</span></div>
    <p class="sub" style="margin:10px 0 0;font-size:13px">Si Google muestra "Google no verificó esta app", tocá <b>Configuración avanzada</b> &rarr; <b>Ir a EnClips</b>, marcá todas las casillas y <b>Continuar</b>. Es normal mientras Google termina de revisar EnClips.</p>
    <div class="fila" style="margin-top:14px"><button class="b" data-con="youtube" ${conectando ? "disabled" : ""}>${conectando === "youtube" ? "Esperando en el navegador..." : yt.length ? "Conectar otro canal" : "Conectar YouTube"}</button></div></div>
  <div class="tarjeta"><div class="cab"><div><h3>TikTok</h3><span class="sub" style="margin:0;font-size:13px">${tt.length ? "Conectado: " + tt.map((x) => "@" + esc(x.nombre)).join(", ") : "Usa tu Claude con el conector de Composio, igual que Instagram. Si ya conectaste TikTok en Composio, toca Revisar conexion."}</span></div><span class="pill ${tt.length ? "ok" : "av"}">${tt.length ? "Conectado" : "Falta conectar"}</span></div>
    <div class="fila" style="margin-top:14px"><button class="b" id="tt-rev">${tt.length ? "Volver a revisar" : "Revisar conexion"}</button><button class="s chico" id="tt-link">Conectar TikTok en Composio</button><button class="s chico" data-pasos="1">Ver paso a paso</button></div></div>
  <h2 style="margin:24px 0 12px">Tus cuentas</h2>${cs.length ? cs.map((x) => `<div class="tarjeta"><div class="cab"><div><h3>${x.red === "instagram" ? "Instagram" : x.red === "tiktok" ? "TikTok" : "YouTube"} &middot; ${esc(x.nombre)}</h3>${x.vencido ? '<span class="pill av">Hay que volver a conectar</span>' : ""}</div><div class="fila">${ms.length > 1 ? `<label style="flex-direction:row;align-items:center;gap:8px">Marca<select data-marca="${x.id}">${ms.map((m) => `<option value="${m.id}" ${x.marcaId === m.id ? "selected" : ""}>${esc(m.nombre || m.id)}</option>`).join("")}</select></label>` : ""}<button class="s chico" data-quitar="${x.id}">Quitar</button></div></div></div>`).join("") : `<div class="tarjeta sub">Todavia no conectaste ninguna cuenta.</div>`}`;
  const ttr = $("#tt-rev", c); if (ttr) ttr.onclick = () => acc(async () => { ttr.disabled = true; ttr.innerHTML = '<span class="spin"></span>Revisando tu TikTok en Composio...'; const e = await api.ttRevisar(); await cargar(); vCuentas(c);
    if (e.estado === "listo") aviso("TikTok conectado: @" + e.usuario); else if (e.estado === "sin_composio") aviso("Tu Claude no tiene Composio. Conectalo primero (mira la tarjeta de Instagram).", true); else if (e.estado === "sin_tiktok") aviso("Composio no tiene TikTok conectado todavia. Toca Conectar TikTok en Composio.", true); else aviso("No pude revisar TikTok: " + (e.mensaje || ""), true); });
  const ttl = $("#tt-link", c); if (ttl) ttl.onclick = () => acc(async () => { aviso("Abriendo Composio para conectar TikTok..."); const ok = await api.ttLinkComposio(); if (!ok) aviso("No pude abrir el link de Composio.", true); });
  c.querySelectorAll("[data-con]").forEach((b) => (b.onclick = () => acc(async () => { conectando = b.dataset.con; vCuentas(c); try { await api.conectarRed(conectando); aviso("Cuenta conectada."); } catch (e) { conectando = null; await cargar(); vCuentas(c); throw e; } conectando = null; await cargar(); vCuentas(c); })));
  const arrancar = (directo) => acc(async () => { if (!directo && !confirm("Se abre una ventana dentro de EnClips. Vos solo iniciás sesión y tocás Permitir; la IA de EnClips hace el resto (usa un poco de tu plan de Claude, solo esta vez). ¿Seguimos?")) return; await api.conectarAuto("instagram", !!directo); conEst = { red: "instagram", fase: "abriendo", mensaje: "Abriendo la ventana...", vivo: [] }; vCuentas(c); seguirConexion(c); });
  c.querySelectorAll("[data-auto]").forEach((b) => (b.onclick = () => arrancar(false)));
  const cso = $("#con-solucionar", c); if (cso) cso.onclick = () => solucionarError((e && (e.error || e.mensaje || ((e.mensajes || []).slice(-1)[0] || {}).texto)) || c.querySelector(".tarjeta").innerText.slice(0, 1500), null, "redes");
  c.querySelectorAll("[data-directo]").forEach((b) => (b.onclick = () => arrancar(true)));
  c.querySelectorAll("[data-pasos]").forEach((b) => (b.onclick = pasosComposio));
  c.querySelectorAll("[data-concancel]").forEach((b) => (b.onclick = () => acc(async () => { await api.conexionCancelar(); conEst = await api.conexionEstado(); vCuentas(c); })));
  c.querySelectorAll("[data-quitar]").forEach((b) => (b.onclick = () => acc(async () => { await api.quitarCuenta(b.dataset.quitar); await cargar(); vCuentas(c); })));
  c.querySelectorAll("[data-marca]").forEach((s) => (s.onchange = () => acc(async () => { await api.cuentaMarca(s.dataset.marca, s.value); await cargar(); })));
}

/* ---------- PUBLICAR ---------- */
let pubSel = null;
function faltaConectar(c, titulo) { c.innerHTML = `<h1>${titulo}</h1><p class="sub">Todavia no hay ninguna cuenta conectada.</p><div class="tarjeta"><div class="cab"><div><h3>Falta conectar</h3><span class="sub" style="margin:0;font-size:13px">Conecta Instagram o YouTube para usar esta pantalla.</span></div><span class="pill av">Falta conectar</span></div><div style="margin-top:14px"><button class="b" id="ira">Conectar mis cuentas</button></div></div>`; $("#ira").onclick = () => ir("cuentas"); }
let PUB_HORIZ = false;
function vPublicar(c, red) {
  const todas = S.cuentas;
  const esHoriz = (f) => { const t = S.trabajos.find((x) => x.final === f); return t ? t.salida === "16:9" : /16x9|horizontal/i.test(f || ""); };
  if (red === "todas") { if (!pubSel) { const l = S.trabajos.find((t) => t.final); if (l) pubSel = l.final; } const h = esHoriz(pubSel); S.cuentas = todas.filter((x) => x.via !== "facebook" && (h ? x.red === "youtube" : true)); PUB_HORIZ = h; }
  else S.cuentas = todas.filter((x) => x.red === red && x.via !== "facebook");
  try { return vPublicarRed(c, red); } finally { S.cuentas = todas; }
}
function vPublicarRed(c, red) {
  const todo = red === "todas", ig = red === "instagram" || (todo && S.cuentas.some((x) => x.red === "instagram"));
  const tk = red === "tiktok" || (todo && S.cuentas.some((x) => x.red === "tiktok")), tituloP = todo ? "Publicar" : red === "instagram" ? "Publicar Reels" : red === "tiktok" ? "Publicar en TikTok" : "Publicar en YouTube";
  if (!S.cuentas.length) return faltaConectar(c, tituloP);
  const listos = S.trabajos.filter((t) => t.final);
  if (!pubSel && listos[0]) pubSel = listos[0].final;
  const pubs = S.publicaciones || [];
  // con varias marcas, solo quedan marcadas las cuentas de la marca de ESE video (nunca el video de un cliente en la cuenta de otro)
  const msP = S.marcas || [], tv = S.trabajos.find((t) => t.final === pubSel || (t.vers || []).some((v) => (v.archivo || v.ruta || v.final || v) === pubSel)), mv = tv ? tv.marcaId || "principal" : null;
  const cuentaVa = (x) => msP.length < 2 || (mv !== null && (x.marcaId || "principal") === mv);
  c.innerHTML = `<h1>${tituloP}</h1><p class="sub">${todo ? (PUB_HORIZ ? "Video horizontal: sale en YouTube. " : "Video vertical: sale como Reel en Instagram, en TikTok y como Short en YouTube. ") + "Escribis el titulo y la descripcion una sola vez y marcas donde sale. " : ""}Elegi el video, las cuentas y cuando sale. Si programas, EnClips publica solo mientras la app este abierta.</p>
  <div class="tarjeta"><h3>1. Video</h3><div class="fila" style="margin-top:10px"><select id="p-video" style="min-width:320px">${listos.map((t) => `<option value="${esc(t.final)}" ${t.final === pubSel ? "selected" : ""}>${esc(t.final.split(/[\\/]/).pop())}</option>`).join("")}${pubSel && !listos.some((t) => t.final === pubSel) ? `<option value="${esc(pubSel)}" selected>${esc(pubSel.split(/[\\/]/).pop())}</option>` : ""}</select><button class="s" id="p-otro">Elegir otro archivo</button></div></div>
  <div class="tarjeta"><h3>2. Texto</h3><div class="fila" style="margin-top:10px;flex-direction:column;align-items:stretch"><div class="fila" style="justify-content:space-between;align-items:center"><span class="sub" id="p-sug-est" style="margin:0;font-size:13px"></span><button class="s chico" id="p-sug">Sugerir otro</button></div><label>Titulo<input id="p-tit" placeholder="Titulo del video"></label><label>Descripcion<textarea id="p-desc" rows="3" placeholder="Descripcion y hashtags"></textarea></label></div></div>
  <div class="tarjeta"><h3>3. Donde</h3><div class="fila" style="margin-top:10px">${S.cuentas.map((x) => `<label class="chk"><input type="checkbox" data-c="${x.id}" ${cuentaVa(x) ? "checked" : ""}>${x.red === "instagram" ? "Instagram" : x.red === "tiktok" ? "TikTok" : "YouTube"} &middot; ${esc(x.nombre)}${msP.length > 1 ? ` <span class="sub" style="margin:0;font-size:12px">(${esc((msP.find((m) => m.id === (x.marcaId || "principal")) || { nombre: "sin marca" }).nombre)})</span>` : ""}</label>`).join("")}</div>
    ${tk ? `<div class="fila" style="margin-top:12px"><label>Quien lo ve en TikTok<select id="p-ttpriv"><option value="PUBLIC_TO_EVERYONE">Todos</option><option value="FOLLOWER_OF_CREATOR">Mis seguidores</option><option value="SELF_ONLY">Solo yo</option></select></label></div><p class="sub" style="margin:8px 0 0;font-size:13px">Mientras TikTok termina de aprobar EnClips, los videos salen como "Solo yo" y tu cuenta tiene que estar en privado. Despues los pasas a Todos desde TikTok.</p>` : ""}
    ${ig ? `<div class="fila" style="margin-top:12px"><label>Como sale<select id="p-prueba"><option value="">Reel normal (lo ven tus seguidores)</option><option value="manual">Trial Reel: solo a no seguidores, vos decidis si lo compartis</option><option value="auto">Trial Reel: se comparte solo con tus seguidores si le va bien</option></select></label></div><p class="sub" style="margin:8px 0 0;font-size:13px">Trial Reel = prueba: Instagram lo muestra primero a gente que no te sigue. Solo cuentas profesionales con la funcion habilitada.</p>` : ""}
    ${S.cuentas.some((x) => x.red === "youtube") ? `<div class="fila" style="margin-top:12px"><label>Privacidad en YouTube<select id="p-priv"><option value="public">Publico</option><option value="unlisted">No listado</option><option value="private">Privado</option></select></label></div>` : ""}</div>
  <div class="tarjeta"><h3>4. Cuando</h3><div class="fila" style="margin-top:10px"><label class="chk"><input type="radio" name="cuando" value="ahora" checked>Ahora</label><label class="chk"><input type="radio" name="cuando" value="luego">Programar</label><input type="datetime-local" id="p-fecha" disabled></div></div>
  <div class="fila" style="margin-bottom:24px"><button class="b" id="p-ok">Publicar</button></div>
  <div id="p-cal"></div><h2 style="margin:10px 0 12px">Cola y publicados</h2>${pubs.length ? pubs.filter((p) => (p.cuentas || []).some((cid) => S.cuentas.some((x) => x.id === cid))).slice(0, 15).map((p) => `<div class="tarjeta"><div class="cab"><div><h3>${esc(p.titulo || p.nombre)}</h3><span class="sub" style="margin:0;font-size:13px">${p.cuando ? "Sale: " + new Date(p.cuando).toLocaleString() : "Inmediato"} &middot; ${esc(p.mensaje || "")}</span></div><span class="pill ${p.estado === "listo" ? "ok" : p.estado === "error" ? "mal" : "av"}">${{ programado: "Programado", publicando: "Publicando", listo: "Publicado", error: "Con error" }[p.estado]}</span></div>${Object.entries(p.resultados || {}).map(([cid, r]) => `<div class="sub" style="margin:8px 0 0;font-size:13px">${esc((S.cuentas.find((x) => x.id === cid) || { nombre: cid }).nombre)}: ${r.ok ? `<a href="#" data-l="${esc(r.url || "")}">${esc(r.url || "publicado")}</a>` : esc(r.error)}</div>`).join("")}${p.estado === "error" ? `<div style="margin-top:10px"><button class="s chico" data-reint="${p.id}">Reintentar</button></div>` : ""}</div>`).join("") : `<div class="tarjeta sub">Todavia no publicaste nada.</div>`}`;
  $("#p-video").onchange = (e) => { pubSel = e.target.value; if (msP.length > 1) vPublicar(c, red); };
  const sugerir = (fresco) => { const f = $("#p-video") && $("#p-video").value; if (!f) return; const est = $("#p-sug-est"); est.innerHTML = '<span class="spin"></span>EnClips esta escribiendo el titulo y la descripcion...';
    api.sugerirTexto(f, !!fresco).then((r) => { if ($("#p-video").value !== f) return; if (fresco || !$("#p-tit").value.trim()) $("#p-tit").value = r.titulo; if (fresco || !$("#p-desc").value.trim()) $("#p-desc").value = r.descripcion; est.textContent = "Recomendado por EnClips. Podes cambiarlo."; }).catch((e) => { est.textContent = e.message; }); };
  $("#p-sug").onclick = () => sugerir(true); setTimeout(() => sugerir(false), 0);
  $("#p-otro").onclick = () => acc(async () => { const r = await api.elegirArchivo("video"); if (r && r[0]) { pubSel = r[0]; vPublicar(c, red); } });
  if (todo) $("#p-video").onchange = (e) => { pubSel = e.target.value; vPublicar(c, red); };
  c.querySelectorAll("input[name=cuando]").forEach((r) => (r.onchange = () => ($("#p-fecha").disabled = r.value !== "luego" || !r.checked)));
  $("#p-ok").onclick = () => acc(async () => {
    const cuentas = [...c.querySelectorAll("[data-c]")].filter((i) => i.checked).map((i) => i.dataset.c); const luego = c.querySelector("input[name=cuando]:checked").value === "luego";
    if (luego && !$("#p-fecha").value) return aviso("Elegi fecha y hora.", true);
    await api.programar({ archivo: $("#p-video").value, titulo: $("#p-tit").value.trim(), descripcion: $("#p-desc").value.trim(), cuentas, cuando: luego ? new Date($("#p-fecha").value).getTime() : null, privacidad: $("#p-priv") ? $("#p-priv").value : "public", privacidadTikTok: $("#p-ttpriv") ? $("#p-ttpriv").value : undefined, prueba: $("#p-prueba") ? $("#p-prueba").value || null : null });
    aviso(luego ? "Programado." : "Publicando en segundo plano."); await cargar(); vPublicar(c, red);
  });
  pintarCalendario(c, red);
  c.querySelectorAll("[data-reint]").forEach((b) => (b.onclick = () => acc(async () => { await api.publicarYa(b.dataset.reint); aviso("Reintentando."); await refrescar(true); })));
  c.querySelectorAll("[data-l]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); if (a.dataset.l) api.abrirLink(a.dataset.l); }));
}

/* ---------- CALENDARIO DE PUBLICACIONES (tanda 3): mes/semana, arrastrar para reprogramar ---------- */
const CAL = { vista: "mes", ref: new Date() };
function pintarCalendario(c, red) {
  const box = c.querySelector("#p-cal"); if (!box) return;
  const pubs = (S.publicaciones || []).filter((p) => p.cuando && (p.cuentas || []).some((cid) => S.cuentas.some((x) => x.id === cid)));
  const dia0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), clave = (d) => d.toLocaleDateString("sv"), hoy = clave(new Date());
  let ini, n; const r = CAL.ref;
  if (CAL.vista === "mes") { const p1 = new Date(r.getFullYear(), r.getMonth(), 1); ini = new Date(p1); ini.setDate(1 - ((p1.getDay() + 6) % 7)); n = 42; }
  else { ini = dia0(r); ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7)); n = 7; }
  const dias = Array.from({ length: n }, (_, i) => { const d = new Date(ini); d.setDate(ini.getDate() + i); return d; });
  const porDia = {}; for (const p of pubs) (porDia[clave(new Date(p.cuando))] = porDia[clave(new Date(p.cuando))] || []).push(p);
  const red1 = (p) => (p.cuentas || []).map((cid) => { const x = S.cuentas.find((y) => y.id === cid); return x ? (x.red === "instagram" ? "IG" : x.red === "tiktok" ? "TT" : "YT") : ""; }).filter(Boolean).join(" ");
  const chip = (p) => `<div class="cal-it cal-${p.estado}" ${p.estado === "programado" ? `draggable="true" data-mv="${p.id}"` : ""} title="${esc((p.titulo || p.nombre) + " · " + new Date(p.cuando).toLocaleString())}"><b>${new Date(p.cuando).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</b> ${esc(red1(p))} ${esc((p.titulo || p.nombre || "").slice(0, CAL.vista === "mes" ? 18 : 40))}</div>`;
  const titulo = CAL.vista === "mes" ? r.toLocaleDateString("es-AR", { month: "long", year: "numeric" }) : "Semana del " + dias[0].toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  box.innerHTML = `<style>.cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal-d{min-height:${CAL.vista === "mes" ? 78 : 220}px;border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px;font-size:12px;overflow:hidden}.cal-d.fuera{opacity:.4}.cal-d.hoy{border-color:var(--acento,#B9F23B)}.cal-d.sobre{background:rgba(185,242,59,.12)}.cal-n{opacity:.7;margin-bottom:3px}.cal-it{border-radius:6px;padding:2px 5px;margin-bottom:3px;background:rgba(255,255,255,.08);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cal-it[draggable]{cursor:grab;background:rgba(185,242,59,.2)}.cal-listo{background:rgba(80,200,120,.2)}.cal-error{background:rgba(240,80,80,.25)}.cal-cab{font-size:12px;opacity:.6;text-align:center}</style>
  <div class="tarjeta"><div class="cab"><h3 style="text-transform:capitalize">Calendario &middot; ${esc(titulo)}</h3><div class="fila" style="gap:6px"><button class="s chico" data-cal="-1">&lsaquo;</button><button class="s chico" data-cal="0">Hoy</button><button class="s chico" data-cal="1">&rsaquo;</button><button class="s chico" data-vista="${CAL.vista === "mes" ? "semana" : "mes"}">Ver ${CAL.vista === "mes" ? "semana" : "mes"}</button></div></div>
  <p class="sub" style="margin:6px 0 10px;font-size:13px">Arrastra una publicacion programada a otro dia para moverla (mantiene la hora). Lo publicado o con error queda fijo.</p>
  <div class="cal-g">${["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"].map((d) => `<div class="cal-cab">${d}</div>`).join("")}${dias.map((d) => `<div class="cal-d ${CAL.vista === "mes" && d.getMonth() !== r.getMonth() ? "fuera" : ""} ${clave(d) === hoy ? "hoy" : ""}" data-dia="${clave(d)}"><div class="cal-n">${d.getDate()}</div>${(porDia[clave(d)] || []).sort((a, b) => a.cuando - b.cuando).map(chip).join("")}</div>`).join("")}</div></div>`;
  box.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = () => { const k = +b.dataset.cal; if (!k) CAL.ref = new Date(); else if (CAL.vista === "mes") CAL.ref = new Date(r.getFullYear(), r.getMonth() + k, 1); else { const x = new Date(r); x.setDate(x.getDate() + 7 * k); CAL.ref = x; } pintarCalendario(c, red); }));
  box.querySelectorAll("[data-vista]").forEach((b) => (b.onclick = () => { CAL.vista = b.dataset.vista; pintarCalendario(c, red); }));
  box.querySelectorAll("[data-mv]").forEach((el) => (el.ondragstart = (e) => { e.dataTransfer.setData("text/plain", el.dataset.mv); e.dataTransfer.effectAllowed = "move"; }));
  box.querySelectorAll("[data-dia]").forEach((d) => { d.ondragover = (e) => { e.preventDefault(); d.classList.add("sobre"); }; d.ondragleave = () => d.classList.remove("sobre");
    d.ondrop = (e) => { e.preventDefault(); d.classList.remove("sobre"); const id = e.dataTransfer.getData("text/plain"), p = pubs.find((x) => x.id === id); if (!p) return;
      const v = new Date(p.cuando), [y, m, dd] = d.dataset.dia.split("-").map(Number), nuevo = new Date(y, m - 1, dd, v.getHours(), v.getMinutes()).getTime(); if (nuevo === p.cuando) return;
      acc(async () => { await api.reprogramar(id, nuevo); aviso("Movido al " + new Date(nuevo).toLocaleString()); await cargar(); vPublicar(c, red); }); }; });
}

/* ---------- METRICAS ---------- */
const num = (n) => (n == null ? "-" : Number(n).toLocaleString("es-AR"));
const pct = (n) => (n == null ? "-" : (+n).toFixed(1).replace(".", ",") + "%");
const dur = (s) => (s == null ? "-" : Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0"));
const horas = (m) => (m == null ? "-" : num(Math.round(m / 60)));
let metCache = {};
const TRAFICO = { YT_SEARCH: "Búsqueda de YouTube", RELATED_VIDEO: "Videos sugeridos", SUBSCRIBER: "Suscripciones y Inicio", EXT_URL: "Externos", SHORTS: "Feed de Shorts", BROWSE: "Funciones de exploración", PLAYLIST: "Listas", YT_CHANNEL: "Páginas del canal", NOTIFICATION: "Notificaciones", NO_LINK_OTHER: "Directo o desconocido", YT_OTHER_PAGE: "Otras páginas de YouTube", END_SCREEN: "Pantallas finales", HASHTAGS: "Hashtags", SOUND_PAGE: "Página de sonido", ANNOTATION: "Tarjetas", CAMPAIGN_CARD: "Campañas", ADVERTISING: "Anuncios", LIVE_REDIRECT: "Redirección en vivo", VIDEO_REMIXES: "Remixes" };
const DISP = { MOBILE: "Celular", DESKTOP: "Compu", TABLET: "Tablet", TV: "TV", GAME_CONSOLE: "Consola", UNKNOWN_PLATFORM: "Otro" };
function linea(puntos, k, alto = 120, color = "var(--acento, #B9F23B)") { // grafico de linea simple en SVG
  if (!puntos.length) return '<p class="sub">Sin datos todavía.</p>';
  const w = 600, max = Math.max(1, ...puntos.map((p) => +p[k] || 0)), dx = puntos.length > 1 ? w / (puntos.length - 1) : w;
  const pts = puntos.map((p, i) => `${(i * dx).toFixed(1)},${(alto - ((+p[k] || 0) / max) * (alto - 8) - 4).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${alto}" preserveAspectRatio="none" style="width:100%;height:${alto}px"><polyline fill="none" stroke="${color}" stroke-width="2.5" points="${pts}"/></svg>`;
}
function barras(filas, etiqueta, valor, fmt = num) {
  if (!filas.length) return '<p class="sub">Sin datos todavía.</p>';
  const max = Math.max(1, ...filas.map((f) => +f[valor] || 0));
  return filas.map((f) => `<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span style="width:170px;font-size:13px">${esc(etiqueta(f))}</span><div class="bar" style="flex:1"><i style="width:${Math.round(100 * (+f[valor] || 0) / max)}%"></i></div><span style="width:70px;text-align:right;font-size:13px">${fmt(f[valor])}</span></div>`).join("");
}
function vMetricas(c, red) {
  const cs = S.cuentas.filter((x) => x.red === red && x.via !== "facebook"), nom = red === "instagram" ? "Instagram" : "YouTube";
  if (!cs.length) return faltaConectar(c, "Metricas de " + nom);
  c.innerHTML = `<h1>Metricas de ${nom}</h1><p class="sub">${red === "youtube" ? "Como en YouTube Studio: últimos 28 días, retención, fuentes de tráfico y público." : "Tus Reels con alcance, vistas e interacciones. Se leen con tu Claude (se guardan 30 minutos)."}</p><div id="mets"></div>`;
  const cont = $("#mets", c);
  cont.innerHTML = cs.map((x) => `<div id="m-${x.id}"><div class="tarjeta"><h3>${nom} &middot; ${esc(x.nombre)}</h3><p class="sub" style="margin:8px 0 0"><span class="spin"></span>Leyendo${red === "instagram" ? " (tu Claude tarda uno o dos minutos)" : ""}...</p></div></div>`).join("");
  for (const x of cs) cargarMet(c, x, false);
}
async function cargarMet(c, x, fresco) {
  const el = $("#m-" + CSS.escape(x.id), c); if (!el) return;
  try {
    const m = metCache[x.id] = await api.metricas(x.id, fresco);
    el.innerHTML = x.red === "youtube" ? pintarYT(x, m) : pintarIG(x, m);
    el.querySelectorAll("[data-l]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); if (a.dataset.l) api.abrirLink(a.dataset.l); }));
    el.querySelectorAll("[data-ret]").forEach((b) => (b.onclick = () => verRetencion(el, x, b.dataset.ret, b.dataset.t)));
    const rf = el.querySelector("[data-refrescar]"); if (rf) rf.onclick = () => { el.innerHTML = `<div class="tarjeta"><span class="spin"></span>Actualizando...</div>`; cargarMet(c, x, true); };
  } catch (e) { el.innerHTML = `<div class="tarjeta"><div class="cab"><h3>${x.red === "instagram" ? "Instagram" : "YouTube"} &middot; ${esc(x.nombre)}</h3><span class="pill av">No pude leer</span></div><p class="sub" style="margin:8px 0 0">${esc(limpiarErr(e.message))}</p></div>`; }
}
function pintarYT(x, m) {
  const ct = m.cuenta, neto = ct.nuevosSuscriptores28 == null ? null : ct.nuevosSuscriptores28 - (ct.perdidosSuscriptores28 || 0);
  const kp = (v, t, sub) => `<div><b>${v}</b><span>${t}</span>${sub ? `<em style="font-size:12px;opacity:.7;font-style:normal">${sub}</em>` : ""}</div>`;
  const edad = {}; for (const f of m.publico) edad[f.ageGroup] = (edad[f.ageGroup] || 0) + (+f.viewerPercentage || 0);
  const gen = {}; for (const f of m.publico) gen[f.gender] = (gen[f.gender] || 0) + (+f.viewerPercentage || 0);
  return `<div class="tarjeta"><div class="cab"><h3>YouTube &middot; ${esc(ct.nombre)}</h3><span class="pill ok">${num(ct.seguidores)} suscriptores</span></div>
    ${ct.analytics ? "" : `<p class="sub">YouTube todavía no dio las estadísticas detalladas de este canal (tarda hasta 48 h en canales nuevos o con pocas vistas).</p>`}
    <div class="kpis">${kp(num(ct.vistas28), "Vistas (28 días)")}${kp(horas(ct.minutos28), "Horas vistas")}${kp((neto > 0 ? "+" : "") + num(neto), "Suscriptores netos", ct.nuevosSuscriptores28 != null ? `+${num(ct.nuevosSuscriptores28)} / -${num(ct.perdidosSuscriptores28)}` : "")}${kp(pct(ct.retenidoPct28), "Retención media")}${kp(dur(ct.duracionMedia), "Duración media vista")}${kp(num(ct.likes28), "Me gusta")}${kp(num(ct.comentarios28), "Comentarios")}${kp(num(ct.compartidos28), "Compartidos")}</div></div>
  <div class="tarjeta"><h3>Vistas por día</h3>${linea(m.diario, "views")}<h3 style="margin-top:14px">Suscriptores ganados por día</h3>${linea(m.diario, "subscribersGained", 80, "#7AB8FF")}</div>
  <div class="tarjeta"><h3>Videos</h3>${m.impresiones ? "" : `<p class="sub" style="font-size:13px">Impresiones y CTR de la miniatura: YouTube los da cuando el canal tiene suficientes datos.</p>`}
    <table class="tabla"><tr><th></th><th>Video</th><th>Vistas</th><th>Retención</th><th>Duración media</th><th>Impresiones</th><th>CTR</th><th>Me gusta</th><th>Coment.</th><th>Suscr.</th><th></th></tr>
    ${m.videos.map((v) => `<tr><td>${v.miniatura ? `<img src="${esc(v.miniatura)}" style="width:96px;border-radius:6px;display:block">` : ""}</td><td><a href="#" data-l="${esc(v.url)}">${esc(v.titulo)}</a><div class="sub" style="font-size:12px;margin:2px 0 0">${new Date(v.fecha).toLocaleDateString("es-AR")} &middot; ${dur(v.duracion)}${v.privacidad && v.privacidad !== "public" ? " &middot; " + (v.privacidad === "unlisted" ? "Oculto" : "Privado") : ""}</div></td><td>${num(v.vistas)}</td><td>${pct(v.retenidoPct)}</td><td>${dur(v.verMedioSeg)}</td><td>${num(v.impresiones)}</td><td>${v.ctr == null ? "-" : pct(v.ctr * (v.ctr <= 1 ? 100 : 1))}</td><td>${num(v.likes)}</td><td>${num(v.comentarios)}</td><td>${num(v.suscriptores)}</td><td><button class="s chico" data-ret="${esc(v.id)}" data-t="${esc(v.titulo)}">Retención</button></td></tr><tr class="ret-fila" id="ret-${esc(v.id)}" style="display:none"><td colspan="11"></td></tr>`).join("") || '<tr><td colspan="11" class="sub">Todavia no hay videos.</td></tr>'}</table></div>
  <div class="tarjeta"><h3>Cómo te encuentran (fuentes de tráfico)</h3>${barras(m.trafico, (f) => TRAFICO[f.insightTrafficSourceType] || f.insightTrafficSourceType, "views")}</div>
  <div class="tarjeta"><h3>Público</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div><b>Edad</b>${barras(Object.entries(edad).map(([k, v]) => ({ k: k.replace("age", "").replace("-", " a "), v })), (f) => f.k + " años", "v", pct)}</div><div><b>Sexo</b>${barras(Object.entries(gen).map(([k, v]) => ({ k: { female: "Mujeres", male: "Hombres", user_specified: "Otro" }[k] || k, v })), (f) => f.k, "v", pct)}</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:14px"><div><b>Países</b>${barras(m.paises, (f) => f.country, "views")}</div><div><b>Dispositivos</b>${barras(m.dispositivos, (f) => DISP[f.deviceType] || f.deviceType, "views")}</div></div></div>`;
}
async function verRetencion(el, x, vid, titulo) {
  const fila = el.querySelector("#ret-" + CSS.escape(vid)); if (!fila) return;
  if (fila.style.display !== "none") { fila.style.display = "none"; return; }
  fila.style.display = ""; const td = fila.firstElementChild; td.innerHTML = '<span class="spin"></span>Leyendo la retención...';
  try {
    const p = await api.retencion(x.id, vid);
    if (!p.length) { td.innerHTML = '<p class="sub">YouTube todavía no tiene la curva de retención de este video (necesita más vistas).</p>'; return; }
    const finalPct = Math.round((+p[p.length - 1].audiencia || 0) * 100);
    td.innerHTML = `<div style="padding:8px 0"><b>Retención de la audiencia</b> <span class="sub" style="font-size:13px">&middot; al final sigue mirando el ${finalPct}% &middot; la línea gris compara con videos parecidos de YouTube (1 = igual que el promedio)</span>
      ${linea(p.map((r) => ({ v: Math.min(1.5, +r.audiencia || 0) })), "v", 140)}${linea(p.map((r) => ({ v: +r.relativa || 0 })), "v", 60, "#999")}
      <div class="sub" style="display:flex;justify-content:space-between;font-size:12px"><span>Inicio</span><span>Mitad</span><span>Final</span></div></div>`;
  } catch (e) { td.innerHTML = `<p class="sub">${esc(limpiarErr(e.message))}</p>`; }
}
function pintarIG(x, m) {
  const ct = m.cuenta, kp = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`;
  return `<div class="tarjeta"><div class="cab"><h3>Instagram &middot; @${esc(ct.nombre)}</h3><div class="fila"><span class="pill ok">${num(ct.seguidores)} seguidores</span><button class="s chico" data-refrescar="1">Actualizar</button></div></div>
    <div class="kpis">${kp(num(ct.seguidores), "Seguidores")}${kp(num(ct.videos), "Publicaciones")}${kp(num(ct.alcance28), "Alcance (28 días)")}${kp(num(ct.vistas28), "Vistas (28 días)")}${kp(num(ct.visitasPerfil28), "Visitas al perfil")}${kp(num(ct.interacciones28), "Interacciones")}</div></div>
  <div class="tarjeta"><h3>Tus publicaciones</h3><table class="tabla"><tr><th></th><th>Publicación</th><th>Vistas</th><th>Alcance</th><th>Me gusta</th><th>Coment.</th><th>Compart.</th><th>Guard.</th><th>Visto medio</th></tr>
    ${m.videos.map((v) => `<tr><td>${v.miniatura ? `<img src="${esc(v.miniatura)}" style="width:64px;border-radius:6px;display:block">` : ""}</td><td><a href="#" data-l="${esc(v.url || "")}">${esc(v.titulo || "(sin texto)")}</a><div class="sub" style="font-size:12px;margin:2px 0 0">${v.fecha ? new Date(v.fecha).toLocaleDateString("es-AR") : ""} &middot; ${esc(v.tipo || "")}</div></td><td>${num(v.vistas)}</td><td>${num(v.alcance)}</td><td>${num(v.likes)}</td><td>${num(v.comentarios)}</td><td>${num(v.compartidos)}</td><td>${num(v.guardados)}</td><td>${v.verMedioSeg == null ? "-" : (+v.verMedioSeg).toFixed(1).replace(".", ",") + " s"}</td></tr>`).join("") || '<tr><td colspan="9" class="sub">Todavía no hay publicaciones.</td></tr>'}</table></div>`;
}

/* ---------- PANEL DE AGENCIA ---------- */
function vPanel(c) {
  if (!S.cuentas.length) return faltaConectar(c, "Panel de agencia");
  c.innerHTML = `<h1>Panel de agencia</h1><p class="sub">Todas tus cuentas en una pantalla, una al lado de la otra.${S.plan && S.plan.cuentas > 1 ? "" : ""}</p><div class="tarjeta"><span class="spin"></span>Leyendo todas las cuentas...</div>`;
  acc(async () => {
    const f = await api.panel(), ms = S.marcas || [], max = (k) => Math.max(1, ...f.filter((x) => x.ok).map((x) => x[k] || 0));
    c.innerHTML = `<h1>Panel de agencia</h1><p class="sub">${f.length} cuenta${f.length === 1 ? "" : "s"} conectada${f.length === 1 ? "" : "s"}. Las barras comparan las vistas de los ultimos videos.</p>
    <div class="tarjeta"><table class="tabla"><tr><th>Cuenta</th><th>Cliente</th><th>Seguidores</th><th>Videos</th><th>Vistas recientes</th><th>Me gusta</th><th>Comentarios</th><th>Mejor video</th></tr>${f.map((x) => x.ok ? `<tr><td><b>${x.red === "instagram" ? "IG" : "YT"}</b> ${esc(x.nombre)}</td><td>${esc((ms.find((m) => m.id === x.marcaId) || { nombre: "Mi marca" }).nombre)}</td><td>${num(x.seguidores)}</td><td>${num(x.videos)}</td><td><div class="bar"><i style="width:${Math.round(100 * (x.vistasRecientes || 0) / max("vistasRecientes"))}%"></i></div>${num(x.vistasRecientes)}</td><td>${num(x.likesRecientes)}</td><td>${num(x.comentariosRecientes)}</td><td>${x.mejor ? esc(x.mejor.titulo.slice(0, 40)) + " (" + num(x.mejor.vistas) + ")" : "-"}</td></tr>` : `<tr><td><b>${x.red === "instagram" ? "IG" : "YT"}</b> ${esc(x.nombre)}</td><td colspan="7" class="sub">${esc(x.error)}</td></tr>`).join("")}</table></div>`;
  });
}

function vPlan(c) {
  // dueno, 2026-12-24: aca se ven los planes, se pasa al anual y se cancela. Pagar y cancelar pasa siempre en Whop.
  c.innerHTML = `<h1>Mi cuenta</h1>${cajaCodigo()}<div id="caja-planes"></div>${PROMO_BB()}`;
  ligarCodigo(c, null, (e) => { const k = $("#caja-planes", c); if (k) k.innerHTML = planesHTML(e); });
}
const PAGO_MES = "https://whop.com/checkout/plan_uIRGEzNfBB3kr/", PAGO_ANIO = "https://whop.com/checkout/plan_IJUbvOfL3j0tR/", WHOP_COMPRAS = "https://whop.com/@me/settings/orders/";
const NIVELES = { mensual: "Mes a mes", anual: "El a\u00f1o entero", bb: "Business Boutique", unico: "Pago unico", intensivo: "Intensivo", cortesia: "Invitado" };
function planesHTML(e) {
  if (!e || !e.conectado || e.sinInternet || (e.plan && !e.nivel)) return "";
  const subs = e.subs || [], n = e.plan ? e.nivel : null, f = (d) => (d ? new Date(d).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }) : ""), link = (u, t, k) => `<a class="btn ${k || ""}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
  const mes = subs.find((x) => x.nivel === "mensual"), anio = subs.find((x) => x.nivel === "anual"), doble = mes && !mes.cancelada && (anio || subs.some((x) => x.nivel === "bb"));
  const pie = (x) => !x ? "" : x.cancelada ? `<p class="sub">Cancelado. Lo usas hasta el ${f(x.hasta)}.</p>` : `${x.hasta ? `<p class="sub">Se renueva el ${f(x.hasta)}.</p>` : ""}${link(x.gestionar || WHOP_COMPRAS, "Cancelar suscripcion", "gris")}`;
  const tarj = (k, precio, lista, mio, accion) => `<div class="plan ${mio ? "mio" : ""}"><div class="cab"><h3>${NIVELES[k]}</h3>${mio ? '<span class="pill ok">Tu plan</span>' : ""}</div><p class="pl-precio">${precio}</p><ul>${lista.map((x) => `<li>${x}</li>`).join("")}</ul>${accion}</div>`;
  const otro = { bb: "EnClips viene incluido en tu membresia de Business Boutique, con hasta 5 marcas.", unico: "Tenes EnClips completo con pago unico: no se renueva ni se cobra de nuevo.", intensivo: `EnClips viene incluido en el intensivo${e.vence ? " hasta el " + f(e.vence) : ""}.`, cortesia: "Tenes EnClips completo por invitacion. No se te cobra nada." }[n];
  const bb = subs.find((x) => x.nivel === "bb"), aviso2 = doble ? `<div class="tarjeta" style="border-color:var(--boton)"><h3>Tenes dos planes activos</h3><p class="sub" style="margin:4px 0 12px">Cancela el mes a mes para no pagar los dos. No perdes nada: seguis con el otro plan.</p>${link(mes.gestionar || WHOP_COMPRAS, "Cancelar el mes a mes")}</div>` : "";
  const suelto = otro ? `<div class="tarjeta"><h3>${NIVELES[n]}</h3><p class="sub" style="margin:4px 0 0">${otro}</p>${bb ? `<div style="margin-top:12px">${pie(bb)}</div>` : ""}</div>` : "";
  if (["bb", "unico", "cortesia"].includes(n) || (!SOLO && !mes && !anio)) return aviso2 + suelto;
  return `${aviso2}${suelto}<h2 style="margin:22px 0 10px">Planes</h2><div class="pl-grid">
    ${tarj("mensual", "US$ 9,99 <span>por mes</span>", ["1 marca", "Los 18 estilos", "La ruta de 30 dias", "Podes editar para tus clientes", "Cancelas cuando quieras"], !!mes, mes ? pie(mes) : anio ? "" : link(PAGO_MES, "Empezar por mes", "gris"))}
    ${tarj("anual", "US$ 49 <span>por a\u00f1o</span>", ["Hasta 5 marcas", "Todo lo del plan mensual", "Clase en vivo todos los meses", "Soporte por WhatsApp", "Pagas 5 meses y usas 12"], !!anio, anio ? pie(anio) : link(PAGO_ANIO, mes ? "Pasar al anual" : "Empezar por a\u00f1o"))}
  </div><p class="sub" style="font-size:13px;margin-top:10px">${mes && !anio ? "Para pasar al anual, compralo con este mismo mail. Despues toca Actualizar mi plan y cancela el mes a mes desde aca, asi no pagas los dos. " : ""}Los pagos y las cancelaciones se hacen en Whop, con tu cuenta. Si cancelas, seguis usando EnClips hasta el final de lo que ya pagaste.</p>`;
}

/* ---------- TUTORIAL ---------- */
const SOPORTE_WA = "541173638727";
const LINKS = { planes: "https://claude.com/pricing", mejorar: "https://edicion.enzodelossantos.com/" };
// instalacion en segundo plano: el progreso se ve en el paso Instalar y en un aviso al terminar
let INSTALANDO = false, LOG_INST = "";
async function instalarTodo() {
  if (INSTALANDO) return; INSTALANDO = true; if (pasoTut === 2) pintarTutorial();
  const vigia = setInterval(async () => { try { await cargar(); if (pasoTut === 2 && !$("#tutorial").classList.contains("oculto")) pintarTutorial(); } catch {} }, 8000);
  try { await api.instalar(); } catch (e) { aviso("No se pudo instalar todo: " + limpiarErr(e.message) + ". Proba de nuevo o escribinos por soporte.", true); }
  clearInterval(vigia); INSTALANDO = false; await cargar(); if (pasoTut === 2) pintarTutorial();
  const d = S.deps || {}; if (d.node && d.ffmpeg && d.python && d.remotion) aviso("Listo: EnClips ya tiene todo instalado.");
}
function abrirTutorial(n) { pasoTut = n; $("#tutorial").classList.remove("oculto"); pintarTutorial(); }
function cerrarTutorial() { $("#tutorial").classList.add("oculto"); api.tutorialVisto(); vista = "inicio"; fase = "cargar"; refrescar(true); }
function dep(ok, n) { return `<li><span>${n}</span><span class="pill ${ok ? "ok" : "av"}">${ok ? "Listo" : "Falta"}</span></li>`; }
function pintarTutorial() {
  const t = $("#tutorial"), d = S.deps;
  const cuerpo = [
    () => `<h1>Bienvenido a EnClips</h1><div class="beta-aviso"><b>EnClips esta en fase beta, recien lanzado.</b> Gracias por estar desde el principio. Cualquier idea, problema o mejora contanosla en <b>Ideas y opiniones</b>, y puntua tus videos editados con estrellas y una nota: asi mejoramos la app y las ediciones mucho mas rapido.</div><p class="sub">${SOLO ? "Primero, entra con tu mail: el mismo con el que compraste EnClips. Se activa solo." : "Primero, entra con tu mail: el mismo con el que te sumaste a Business Boutique. EnClips viene incluido en tu membresia y se activa solo."}</p>${cajaCodigo()}`,
    () => `<h1>Que necesitas</h1><p class="sub">Solo dos cosas. Nada mas.</p><div class="tarjeta"><h3>1. Una cuenta de Claude de pago (Pro o Max)</h3><p class="sub" style="margin:6px 0 12px">Claude es quien mira tu video y decide como editarlo. EnClips lo usa por vos, en segundo plano, con tu propio plan.</p><div class="fila"><button class="s" data-l="planes">Ver planes de Claude</button></div></div><div class="tarjeta"><h3>2. Esta compu</h3><p class="sub" style="margin:6px 0 0">Los videos se arman aca, en tu compu. No se suben a ningun lado. Sirve una compu comun, con 8 GB de memoria.</p></div>`,
    () => `<h1>Instalar</h1><p class="sub">Un boton y queda todo listo.</p><div class="tarjeta"><ul class="lista">${dep(d.node, "Base de armado")}${dep(d.ffmpeg && d.ffprobe, "Herramientas de video")}${dep(d.python, "Escucha de tu voz")}${dep(d.remotion, "Textos animados")}</ul>${INSTALANDO ? `<div class="inst-prog"><div class="barra"><i style="width:${Math.max(8, Math.round(100 * [d.node, d.ffmpeg && d.ffprobe, d.python, d.remotion].filter(Boolean).length / 4))}%"></i></div><p class="sub" style="margin:8px 0 0"><span class="spin"></span> <b id="inst-ahora">Instalando... puede tardar entre 5 y 15 minutos la primera vez.</b><br>Podes tocar Siguiente y seguir con los otros pasos: se instala solo en segundo plano.</p></div>` : ""}<div class="fila" style="margin-top:14px">${d.node && d.ffmpeg && d.python && d.remotion ? `<span class="pill ok">Todo instalado</span>` : INSTALANDO ? "" : `<button class="b" id="inst">Instalar todo</button>`}<button class="s chico" id="inst-ver" style="margin-left:auto">Ver detalles</button></div><div class="log oculto" id="log"></div></div>`,
    () => `<h1>Conectar con Claude</h1><p class="sub">Claude es el que piensa cada edicion. Se conecta una sola vez.</p><div class="tarjeta" id="bc"></div>`,
    () => `<div id="tcompu"></div>`,
    () => `<h1>Tu marca</h1><p class="sub">Una sola vez. Despues todos tus videos salen con tus colores y tu letra.</p><div class="tarjeta">${formMarca(S.marca)}</div>`,
    () => `<h1>Donde van tus videos</h1><p class="sub">Dos carpetas en tu Escritorio. Tambien las ves adentro de EnClips, en Mis videos.</p><div class="tarjeta"><ul class="lista"><li><span><b>Videos crudos</b><br><span class="sub" style="margin:0">Pone aca lo que grabaste</span></span></li><li><span><b>Videos editados</b><br><span class="sub" style="margin:0">Aca aparece tu video terminado</span></span></li></ul>${S.config.carpetaCrudos ? `<div class="fila" style="margin-top:14px"><span class="pill ok">Carpetas listas</span><button class="s chico" id="car">Abrirlas</button></div>` : ""}</div>`,
    () => `<h1>Conecta tus redes</h1><p class="sub">Para publicar y ver tus numeros. Se hace una sola vez y podes dejarlo para despues (tambien esta en Ajustes, Mis cuentas).</p><div class="tarjeta"><ul class="lista"><li><span><b>Instagram y TikTok:</b> se conectan con <b>Composio</b>, un conector gratis que se suma a tu Claude. Toca Conectar: la IA lo agrega por vos y vos solo tocas Permitir.</span></li><li><span><b>YouTube:</b> entras con tu cuenta de Google y tocas Permitir.</span></li></ul></div><style>#tcuentas > h1, #tcuentas > h1 + .sub { display: none; }</style><div id="tcuentas"></div>`,
    () => `<h1>Tu primer video</h1><p class="sub">Tres pasos.</p><div class="tarjeta"><ol class="lista" style="list-style:decimal inside"><li>Suelta tus videos en EnClips o ponelos en "Videos crudos".</li><li><span>Toca <b>Editar mi video</b>: sale editado. Con un boton, ademas, en 5 estilos distintos. Si queres, agregale fotos o clips con Recursos.</span></li><li style="display:none">sale editado con sus variaciones. Si queres, agregale fotos o clips con Recursos.</li><li>Tu video aparece en "Videos editados". Vos seguis con lo tuyo.</li></ol></div>`,
  ][pasoTut]();
  t.innerHTML = `<div class="tl"><div class="logo" style="margin-bottom:16px"><span class="punto"></span>EnClips</div>${S.config.tutorialVisto ? `<button class="b" id="saltar0" style="margin-bottom:12px">Saltar el tutorial</button>` : ""}${PASOS.map((p, i) => `<button class="p ${i === pasoTut ? "act" : ""} ${i < pasoTut ? "hecho" : ""}" data-p="${i}"><span class="n">${i < pasoTut ? "&#10003;" : i + 1}</span>${p}</button>`).join("")}<div style="flex:1"></div><button class="s" id="saltar">Saltar el tutorial</button></div><div class="tc"><div class="cuerpo">${cuerpo}<div class="pie"><button class="s" id="atras" ${pasoTut ? "" : "disabled"}>Atras</button><button class="b" id="sig">${pasoTut === ULT ? "Empezar" : pasoTut === 6 && !S.config.carpetaCrudos ? "Crear mis carpetas" : pasoTut === 7 && !S.cuentas.length ? "Saltear por ahora" : "Siguiente"}</button></div></div></div>`;
  t.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { pasoTut = +b.dataset.p; pintarTutorial(); }));
  t.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => api.abrirLink(LINKS[b.dataset.l])));
  ($("#atras", t) || {}).onclick = () => { pasoTut--; pintarTutorial(); }; ($("#saltar", t) || {}).onclick = cerrarTutorial; ($("#saltar0", t) || {}).onclick = cerrarTutorial;
  ($("#sig", t) || {}).onclick = () => (pasoTut === ULT ? cerrarTutorial() : (pasoTut++, pintarTutorial()));
  // el primer paso es entrar con el mail: sin cuenta no se avanza (salvo que el servidor no responda)
  if (pasoTut === 0) { const ir2 = () => acc(async () => { const e = await api.cuentaEstado().catch(() => null); if (e && e.conectado) { pasoTut++; return pintarTutorial(); } if (e === null || (e && e.sinServidor)) { aviso("No pudimos conectar con EnClips. Seguimos y entras despues desde Mi plan."); pasoTut++; return pintarTutorial(); } aviso("Entra con tu mail para seguir. Te llega un codigo de 6 numeros.", true); }); ($("#sig", t) || {}).onclick = ir2; const sa = $("#saltar", t); if (sa) sa.classList.add("oculto"); }
  if (pasoTut === 0) ligarCodigo(t, async () => pintarTutorial());
  if (pasoTut === 2) { const v = $("#inst-ver", t); if (v) v.onclick = () => $("#log", t).classList.toggle("oculto"); const lg = $("#log", t); if (lg) lg.textContent = LOG_INST; }
  if (pasoTut === 2 && $("#inst", t)) ($("#inst", t) || {}).onclick = () => instalarTodo();
  if (pasoTut === 3) { const redo = () => bloqueClaude($("#bc", t), redo); redo(); }
  if (pasoTut === 4) vCompu($("#tcompu", t), true);
  if (pasoTut === 5) ligarMarca(t, () => { pasoTut++; pintarTutorial(); });
  if (pasoTut === 7) vCuentas($("#tcuentas", t));
  if (pasoTut === 6) { const ca = $("#car", t); if (ca) ca.onclick = () => acc(() => api.carpetas()); if (!S.config.carpetaCrudos) ($("#sig", t) || {}).onclick = () => acc(async () => { await api.carpetas(); await cargar(); pintarTutorial(); aviso("Listo: tus carpetas estan en el Escritorio."); }); }
}
api.onLog((m) => { LOG_INST += m + "\n"; const ah = $("#inst-ahora"); if (ah && INSTALANDO) ah.textContent = "Instalando: " + String(m).replace(/^> /, "").slice(0, 70) + "..."; const l = $("#log"); if (l) { l.textContent += m + "\n"; l.scrollTop = l.scrollHeight; } });

/* ---------- ciclo ---------- */
async function refrescar(forzar) {
  if (document.hidden && !forzar) return; // minimizada o en la bandeja: no gasta nada
  if (refrescar.va) return; refrescar.va = true; // nunca dos consultas encimadas (antes se apilaban si el estado tardaba)
  try { await cargar(); } catch { refrescar.va = false; return; } refrescar.va = false;
  menu();
  if (!$("#tutorial").classList.contains("oculto")) return;
  if (vista === "inicio" && S.plan && fase === "cargar") {
    const h = JSON.stringify([S.trabajos.map((t) => [t.id, t.estado, t.pipeline, t.etapa, t.progreso, t.mensaje, t.actualizado, (t.vivo || []).length]), S.agente && S.agente.logueado]);
    if (forzar || h !== hashInicio) { hashInicio = h; if ($("#trabajos")) trabajosVista(); else pintar(); }
  } else if (/publicar|ideas/.test(vista)) {
    const h = JSON.stringify([S.publicaciones, S.agenteCola && S.agenteCola.ideas, S.textos.length, S.cerebro]);
    if (h !== hashVista && !document.activeElement.matches("input,textarea,select")) { hashVista = h; pintar(); }
  }
}
(async () => {
  await cargar(); menu(); pintar();
  if (!HW().medida && S.config.tutorialVisto) medirCompu(true).catch(() => {});
  if (!S.config.tutorialVisto) abrirTutorial(0);
  setInterval(() => refrescar(false), 2000);
})();

/* ---------- CAMPANITA: novedades y actualizaciones ---------- */
let NOV = null, VER = null;
function pintarCampana() { const i = document.querySelector("#campana i"); if (i) i.classList.toggle("oculto", !NOV && !(VER && VER.recien)); }
function abrirNovedad() {
  let m = document.getElementById("modal-nov"); if (!m) { m = document.createElement("div"); m.id = "modal-nov"; document.body.appendChild(m); }
  const v = VER || { actual: "" }, rec = v.recien;
  const bloqueRec = rec ? `<div class="tarjeta" style="margin:14px 0 0;text-align:left;border-color:#A855F7;max-height:340px;overflow:auto"><b>&#10003; EnClips se actualizo a la version ${esc(rec.a)}</b><p class="sub" style="margin:4px 0 8px;font-size:12px">${rec.de === "anterior" ? "Esto es todo lo nuevo:" : "Antes tenias la " + esc(rec.de) + ". Esto es lo nuevo:"}</p>${(rec.cambios || []).map((x) => `<p class="sub" style="margin:6px 0 0"><b>${esc(x.version)}</b> &middot; ${esc(x.texto)}</p>`).join("")}</div>` : "";
  const bloqueNov = NOV ? `<div class="tarjeta" style="margin:14px 0 0;text-align:left"><b>Salio la version ${esc(NOV.version)}</b>${NOV.notas ? `<p class="sub" style="margin:6px 0 0">${esc(NOV.notas)}</p>` : ""}</div>` : "";
  m.innerHTML = `<div class="mm-fondo"></div><div class="mm-caja"><h2>${NOV ? "Hay una version nueva de EnClips" : rec ? "EnClips se actualizo" : "Estas al dia"}</h2><p class="sub">Tu version: <b>${esc(v.actual)}</b>${!NOV && !rec ? ". Cuando salga una nueva, te avisamos aca." : ""}</p>${bloqueRec}${bloqueNov}<div class="fila" style="justify-content:center;margin-top:16px"><button class="s" id="nov-no">Cerrar</button>${!NOV ? `<button class="b" id="nov-buscar">Buscar actualizaciones</button>` : ""}${NOV ? `<button class="b" id="nov-si">${NOV.lista ? "Actualizar ahora" : "Se esta descargando..."}</button>` : ""}</div></div>`;
  m.className = "abierto"; const cerrar = () => { m.className = ""; if (rec) { api.versionVista(); VER = { ...VER, recien: null }; pintarCampana(); } };
  m.querySelector(".mm-fondo").onclick = cerrar; m.querySelector("#nov-no").onclick = cerrar;
  const bu = m.querySelector("#nov-buscar"); if (bu) bu.onclick = async () => { bu.disabled = true; bu.innerHTML = '<span class="spin"></span>Buscando...'; let n = null; try { n = await api.buscarActualizacion(); } catch { bu.disabled = false; bu.textContent = "Buscar actualizaciones"; return aviso("Para buscar desde aca, primero actualiza una vez: escribi /enclips:abrir en Claude.", true); } NOV = n || null; pintarCampana(); if (NOV) abrirNovedad(); else { bu.disabled = false; bu.textContent = "Buscar actualizaciones"; aviso("Estas al dia: tenes la ultima version de EnClips."); } };
  const si = m.querySelector("#nov-si"); if (si) si.onclick = () => acc(async () => { const ok = await api.actualizarYa(); if (!ok) return aviso("No pude arrancar la actualizacion. Cerra Claude, abrilo de nuevo y escribi /enclips:abrir.", true); if (NOV && NOV.plugin) { m.className = ""; aviso("Actualizando EnClips: en unos minutos se reinicia solo con la version nueva. No cierres Claude."); } });
}
api.version().then((v) => { VER = v; pintarCampana(); if (v && v.recien) aviso(`EnClips se actualizo a la version ${v.recien.a}. Toca la campanita para ver que trae.`); }).catch(() => {});
document.addEventListener("click", (e) => { if (e.target.closest("#campana")) abrirNovedad(); });
if (api.onNovedad) api.onNovedad((n) => { NOV = n; pintarCampana(); });
if (api.onPlan) api.onPlan(async () => { await cargar(); menu(); pintar(); });
api.novedad().then((n) => { NOV = n; pintarCampana(); }).catch(() => {});

/* ---------- IA DE ENCLIPS (boton flotante, 0.4.8) ---------- */
const iniciarIA = () => {
  const hist = [{ de: "ia", texto: "¡Hola! Soy la IA de EnClips. Preguntame lo que necesites: cómo editar, publicar, conectar tus cuentas o leer tus métricas." }];
  const pintarIA = () => { const box = $("#ia-msgs"); box.innerHTML = hist.map((m) => `<div class="m ${m.de === "yo" ? "yo" : "ia"}">${m.pensando ? '<span class="spin"></span>Pensando...' : esc(m.texto).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</div>`).join(""); box.scrollTop = box.scrollHeight; };
  $("#ia-boton").onclick = () => { $("#ia-panel").classList.toggle("oculto"); pintarIA(); if (!$("#ia-panel").classList.contains("oculto")) $("#ia-texto").focus(); };
  $("#ia-cerrar").onclick = () => $("#ia-panel").classList.add("oculto");
  $("#ia-form").onsubmit = async (e) => {
    e.preventDefault(); const t = $("#ia-texto").value.trim(); if (!t || hist.some((m) => m.pensando)) return;
    $("#ia-texto").value = ""; hist.push({ de: "yo", texto: t }); const p = { de: "ia", pensando: true }; hist.push(p); pintarIA();
    try { const r = await api.preguntarIA(hist.filter((m) => !m.pensando)); p.texto = r; } catch (er) { p.texto = limpiarErr(er.message); }
    delete p.pensando; pintarIA();
  };
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarIA); else setTimeout(iniciarIA, 0);

/* ---------- SUSCRIPCION en Mi plan (cancelar / reactivar, 0.4.8) ---------- */



/* ---------- SOLUCIONAR ERROR (dueno, 2026-12-15): el Claude del usuario arregla su compu en segundo plano ---------- */
async function solucionarError(error, id, clave) {
  clave = clave || id || "general";
  let m = document.getElementById("modal-rep"); if (!m) { m = document.createElement("div"); m.id = "modal-rep"; document.body.appendChild(m); }
  const pintar = (e) => {
    const fin = e && e.listo;
    m.innerHTML = `<div class="mm-fondo"></div><div class="mm-caja" style="text-align:center"><h2>${!fin ? "Encontrando una solucion" : e.ok ? "Listo, lo arreglamos" : "No pudimos arreglarlo solos"}</h2>
      <p class="sub">${!fin ? esc((e && e.etapa) || "Revisando el error") + "... Tu Claude esta revisando tu compu. Podes seguir usando EnClips." : esc(e.resumen || "")}${fin && e.ok && id ? " Ya lo estamos volviendo a hacer." : ""}</p>
      ${!fin ? `<div style="height:8px;border-radius:8px;background:rgba(127,127,127,.25);overflow:hidden;margin:18px 0 4px"><div style="height:100%;width:${(e && e.pct) || 5}%;background:#A855F7;transition:width .6s"></div></div>` : ""}
      <div class="fila" style="justify-content:center;margin-top:16px"><button class="s" id="rep-cerrar">${fin ? "Cerrar" : "Seguir en segundo plano"}</button>${fin && !e.ok ? `<button class="b" id="rep-reportar">Reportar error</button>` : ""}</div></div>`;
    m.className = "abierto";
    m.querySelector("#rep-cerrar").onclick = () => (m.className = "");
    const rp = m.querySelector("#rep-reportar"); if (rp) rp.onclick = async () => { try { await api.repararReporte(error, id); aviso("Copiamos el detalle del error. Pegalo en el chat de soporte y lo arreglamos."); } catch { aviso("No pude copiar el detalle."); } };
  };
  let e; try { e = await api.repararIniciar(clave, String(error || ""), id || null); } catch { return aviso("Para usar Solucionar error, actualiza EnClips: toca la campanita y despues Buscar actualizaciones."); }
  pintar(e);
  const t = setInterval(async () => { try { e = await api.repararEstado(clave); } catch {} if (e && m.className === "abierto") pintar(e); if (!e || e.listo) { clearInterval(t); if (e && e.listo && m.className !== "abierto") aviso(e.ok ? "Arreglado: " + e.resumen : "No pudimos arreglar el error solos. Toca Solucionar error para ver el detalle.", !e.ok); if (typeof refrescar === "function") refrescar(true); } }, 1500);
}


/* ---------- PASO A PASO DE COMPOSIO (dueno, 2026-12-15): para quien no lo tiene y prefiere hacerlo a mano ---------- */
function pasosComposio() {
  let m = document.getElementById("modal-pasos"); if (!m) { m = document.createElement("div"); m.id = "modal-pasos"; document.body.appendChild(m); }
  const URL_C = "https://connect.composio.dev/mcp";
  const paso = (n, t, d) => `<div style="display:flex;gap:12px;margin:12px 0;text-align:left"><b style="flex:0 0 26px;height:26px;border-radius:50%;background:#A855F7;color:#fff;display:flex;align-items:center;justify-content:center">${n}</b><div><b>${t}</b>${d ? `<p class="sub" style="margin:2px 0 0">${d}</p>` : ""}</div></div>`;
  m.innerHTML = `<div class="mm-fondo"></div><div class="mm-caja" style="max-height:85vh;overflow:auto"><h2>Conectar Composio a tu Claude</h2><p class="sub">Composio es gratis. Se hace una sola vez y sirve para Instagram y TikTok. YouTube no lo necesita: se conecta con su boton.</p>
    ${paso(1, "Abri la pagina de conectores de Claude", `<a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener">claude.ai/settings/connectors</a> (inicia sesion con tu cuenta de Claude si te la pide)`)}
    ${paso(2, "Toca Agregar conector personalizado", "En ingles dice Add custom connector. A veces esta dentro de un boton + o Agregar.")}
    ${paso(3, "Completa los datos y toca Agregar", `Nombre: <b>Composio</b><br>URL: <b>${URL_C}</b> <button class="s chico" id="pc-copiar" style="margin-left:6px">Copiar</button>`)}
    ${paso(4, "Toca Conectar en el conector Composio", "Se abre Composio: crea tu cuenta (con Google es lo mas facil) y toca Permitir / Allow.")}
    ${paso(5, "Conecta Instagram y TikTok", "Abri un chat nuevo en Claude y escribi: <b>conecta mi Instagram y mi TikTok en Composio</b>. Claude te da un link por cada red: abrilo, inicia sesion y toca Permitir. Instagram tiene que ser cuenta profesional o de creador.")}
    ${paso(6, "Cerra Claude, abrilo y escribi /enclips:abrir", "Asi tu Claude ve Composio. Despues toca Ya tengo Composio en mi Claude (Instagram) y Revisar conexion (TikTok).")}
    <div class="fila" style="justify-content:center;margin-top:16px"><button class="b" id="pc-cerrar">Listo</button></div></div>`;
  m.className = "abierto";
  m.querySelector(".mm-fondo").onclick = m.querySelector("#pc-cerrar").onclick = () => (m.className = "");
  m.querySelector("#pc-copiar").onclick = () => navigator.clipboard.writeText(URL_C).then(() => aviso("Copiado: pegalo en URL."));
}
