/* EnClips "Vision": aplica el tema (claro u oscuro; por defecto el del sistema) y agrega el selector en la barra lateral. */
(function () {
  const sistema = () => (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro");
  const poner = (t) => { document.documentElement.dataset.tema = t; try { localStorage.tema = t; } catch {} pintarSel(); try { window.api && api.temaVentana && api.temaVentana(t); } catch {} };
  document.documentElement.dataset.so = (window.api && api.plataforma) || "";
  function pintarSel() {
    const lat = document.getElementById("lateral"); if (!lat) return;
    let s = document.getElementById("tema-sel");
    if (!s) { s = document.createElement("div"); s.id = "tema-sel"; s.className = "tema-sel"; const pie = document.getElementById("pie-plan"); lat.insertBefore(s, pie || null); }
    const t = document.documentElement.dataset.tema;
    s.innerHTML = `<button data-t="claro" class="${t === "claro" ? "act" : ""}" title="Modo claro">&#9728;&#65038;<span class="tn"> Claro</span></button><button data-t="oscuro" class="${t === "oscuro" ? "act" : ""}" title="Modo oscuro">&#9789;<span class="tn"> Oscuro</span></button>`;
    s.querySelectorAll("button").forEach((b) => (b.onclick = () => poner(b.dataset.t)));
  }
  let guardado = null; try { guardado = localStorage.tema; } catch {}
  document.documentElement.dataset.tema = guardado === "claro" || guardado === "oscuro" ? guardado : sistema();
  try { window.api && api.temaVentana && api.temaVentana(document.documentElement.dataset.tema); } catch {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pintarSel); else pintarSel();
  window.temaEnClips = poner;
  // resumen del Inicio con numeros grandes y objetos 3D (emojis de Apple de la app)
  const em = (f) => (typeof S !== "undefined" && S && S.emojiDir ? S.emojiDir.replace(/\/$/, "") + "/" : "emoji/") + f;
  window.resumenInicio = function () {
    const c = document.getElementById("contenido"); if (!c || typeof S === "undefined" || !S || !S.trabajos || typeof vista === "undefined" || vista !== "inicio" || !S.plan) return;
    const zona = c.querySelector(".pest-ini"); if (!zona) return;
    const hechos = S.trabajos.filter((t) => t.estado === "terminado"), semana = hechos.filter((t) => Date.now() - new Date(t.actualizado || 0).getTime() < 7 * 864e5).length;
    const horas = Math.round(hechos.length * 1.5);
    let r = c.querySelector(".resumen"); if (!r) { r = document.createElement("div"); r.className = "resumen"; zona.parentNode.insertBefore(r, zona); }
    const clave = [hechos.length, semana].join("|"); if (r.dataset.k === clave) return; r.dataset.k = clave;
    r.innerHTML = `<div class="res-it"><span>Videos editados</span><b>${hechos.length}</b><img class="obj3d" src="${em("1f3ac.png")}" alt=""></div>
      <div class="res-it"><span>Esta semana</span><b>${semana}</b><img class="obj3d" src="${em("1f4c8.png")}" alt="" style="animation-delay:-2s"></div>
      <div class="res-it"><span>Horas que te ahorraste</span><b>${horas}<sup>h</sup></b><img class="obj3d" src="${em("23f1-fe0f.png")}" alt="" style="animation-delay:-4s"></div>`;
    zona.querySelectorAll("button[data-pi]").forEach((b) => { if (b.querySelector(".obj3d")) return; const f = b.dataset.pi === "clips" ? "2702-fe0f.png" : "1f3a5.png"; const i = document.createElement("img"); i.className = "obj3d"; i.src = em(f); b.prepend(i); });
  };
  setInterval(() => { try { if (!document.hidden) window.resumenInicio(); } catch {} }, 1500);
})();
