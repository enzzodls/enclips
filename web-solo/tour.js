/* ===== Tour guiado (0.6): despues del tutorial, resalta donde tocar y que completar primero ===== */
const PASOS_TOUR = [
  { ir: "inicio", sel: '#menu .item[data-v="inicio"]', t: "Bienvenido a EnClips", d: "EnClips es el software de Business Boutique para tu marca personal: edita tus videos, arma carruseles, estudia a tu competencia y te dice que funciono. Te muestro por donde empezar (un minuto)." },
  { ir: "marca", sel: '#menu .item[data-v="marca"]', t: "Paso 1: Mi marca", d: "Lo PRIMERO. Todo lo que EnClips necesita saber de vos y de tu marca. Cuanto mas completes aca, mejor salen tus videos, guiones y carruseles." },
  { ir: "marca", sec: "negocio", sel: '[data-sec="negocio"]', t: "Tu negocio", d: "Contale que vendes, a quien, que le duele a tu cliente y como hablas. Si ya trabajas tu marca con una IA, toca Completar con mi IA y se cargan solas. Son preguntas cortas: nada es obligatorio, pero cada respuesta mejora la edicion." },
  { ir: "marca", sec: "voz", sel: '[data-sec="voz"]', t: "Tu voz y tus videos", d: "Pega tus redes y subi 2 a 5 videos tuyos que te representen. Asi aprende tu ritmo, tus palabras y tu energia." },
  { ir: "marca", sec: "referencias", sel: '[data-sec="referencias"]', t: "Referencias", d: "Videos de otros que te gustan como estan editados (archivo o link de Instagram, TikTok o YouTube). Se usan en todos tus videos." },
  { ir: "marca", sec: "identidad", sel: '[data-sec="identidad"]', t: "Identidad visual", d: "Tus colores, letras y logo. Si tenes web, pega el link y EnClips los saca solo." },
  { ir: "marca", sec: "manual", sel: '[data-sec="manual"]', t: "El manual de tu marca", d: "Cuando completes lo anterior, toca Armar el manual. Tu director creativo lo escribe y el editor lo lee antes de cada video." },
  { ir: "marca", sec: "competencia", sel: '[data-sec="competencia"]', t: "Tu competencia", d: "Agrega a tus competidores y a los que hacen lo que te gustaria hacer. Tu analista los estudia cada semana y te dice como superarlos." },
  { ir: "marca", sec: "instagram", sel: '[data-sec="instagram"]', t: "Instagram, YouTube y TikTok", d: "Conecta tus redes: vas a ver tus numeros, tu estratega te dice que funciono y que hacer mas, y podes publicar desde EnClips." },
  { ir: "plan", sel: "#saldo:not(.oculto)", t: "Tus creditos", d: "Siempre los ves aca arriba. Editar un video gasta 1 credito y los cambios despues son gratis. Sacar los clips de un video largo gasta 1 y editarlos todos juntos, 1 mas. Un carrusel, 1. Al lado de cada boton de editar ves una moneda con lo que va a gastar." },
  { ir: "plan", sel: ".caja-creditos", t: "El detalle en Mi plan", d: "Tu plan suma creditos cada mes y cada carga dura 90 dias. Aca ves cuantos te quedan, cuando vencen, que gasta cada cosa y podes cargar mas con un pack." },
  { ir: "carruseles", sel: '#menu .item[data-v="carruseles"]', t: "Carruseles", d: "Contale una idea y sale el carrusel completo, con tu marca, listo para subir." },
  { ir: "inicio", sel: "#zona", t: "Tu primer video", d: "Cuando tengas tu marca armada, solta aca un video. Te guia paso a paso: que queres transmitir, tipo de video, nivel de edicion y una referencia." },
  { ir: null, sel: "#tema-sel", t: "Claro u oscuro", d: "Elegi como queres ver EnClips. Y si queres repetir este tour, esta en Ajustes. ¡A crear!" },
];
let TOUR = null;
function iniciarTour() { TOUR = { i: 0 }; document.body.classList.add("con-tour"); pasoTour(); }
function cerrarTour() { const o = document.getElementById("tour"); if (o) o.remove(); document.body.classList.remove("con-tour"); TOUR = null; try { localStorage.tourVisto060 = "1"; } catch {} }
async function pasoTour() {
  if (!TOUR) return; const p = PASOS_TOUR[TOUR.i]; if (!p) return cerrarTour();
  if (p.sec && typeof AGC !== "undefined") AGC.sec = p.sec;
  if (p.ir && (vista !== p.ir || p.sec)) { if (vista !== p.ir) irOrigTour(p.ir); else pintar(); }
  let el = null; for (let k = 0; k < 25 && !(el = document.querySelector(p.sel)); k++) await new Promise((r) => setTimeout(r, 120));
  let o = document.getElementById("tour"); if (!o) { o = document.createElement("div"); o.id = "tour"; document.body.appendChild(o); }
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 1, top: innerHeight / 2 - 1, width: 2, height: 2 };
  if (el) el.scrollIntoView({ block: "nearest" });
  const pad = 8, x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
  const derecha = x + w + 380 < innerWidth, cx = derecha ? x + w + 18 : Math.max(16, Math.min(innerWidth - 376, x)), cy = derecha ? Math.max(16, Math.min(innerHeight - 230, y)) : (y + h + 230 < innerHeight ? y + h + 14 : Math.max(16, y - 214));
  o.innerHTML = `<div class="tour-hueco" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>
    <div class="tour-carta" style="left:${cx}px;top:${cy}px"><div class="tour-n">${TOUR.i + 1} de ${PASOS_TOUR.length}</div><h3>${p.t}</h3><p>${p.d}</p>
      <div class="tour-puntos">${PASOS_TOUR.map((_, k) => `<i class="${k === TOUR.i ? "act" : k < TOUR.i ? "h" : ""}"></i>`).join("")}</div>
      <div class="fila" style="justify-content:space-between;margin-top:12px"><button class="s chico" id="tour-saltar">Saltar el tour</button><div class="fila" style="gap:8px">${TOUR.i ? '<button class="s chico" id="tour-atras">Atras</button>' : ""}<button class="b" id="tour-sig">${TOUR.i === PASOS_TOUR.length - 1 ? "Empezar" : "Siguiente"}</button></div></div></div>`;
  document.getElementById("tour-saltar").onclick = cerrarTour;
  const a = document.getElementById("tour-atras"); if (a) a.onclick = () => { TOUR.i--; pasoTour(); };
  document.getElementById("tour-sig").onclick = () => { TOUR.i++; if (TOUR.i >= PASOS_TOUR.length) { cerrarTour(); irOrigTour("marca"); } else pasoTour(); };
}
window.addEventListener("resize", () => TOUR && pasoTour());
// "tour" en el menu de Ajustes lo vuelve a abrir; la primera vez arranca solo cuando termina el tutorial
const irOrigTour = ir;
ir = function (v) { if (v === "tour") { return iniciarTour(); } return irOrigTour(v); };
setInterval(() => { try { if (TOUR || typeof S === "undefined" || !S || !S.plan || !S.config || !S.config.tutorialVisto) return; if (localStorage.tourVisto060) return; const tut = document.getElementById("tutorial"); if (tut && !tut.classList.contains("oculto")) return; if (document.getElementById("asis")) return; iniciarTour(); } catch {} }, 1500);
