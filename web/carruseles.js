/* ===== Carruseles (0.6): la skill de carruseles de EnClips con pantalla propia ===== */
let CAR = { objetivo: "Guardados", slides: "auto", ver: null, idea: "", borrador: null, oculto: false };
const OBJ_CAR = [["Guardados", "Que lo guarden (valor, listas, pasos)"], ["Compartidos", "Que lo manden a alguien"], ["Comentarios", "Que opinen"], ["Seguidores", "Que te sigan"], ["Ventas", "Que te escriban o compren"]];
async function vCarruseles(c) {
  let lista = []; try { lista = await api.carruseles(); } catch {}
  const mid = () => (typeof AGC !== "undefined" && AGC ? AGC.marca : "principal");
  let refs = []; try { const ag = await api.agencia(mid()); refs = (ag.refs && ag.refs.carruseles) || []; } catch {}
  if (!CAR.borrador && !CAR.oculto) { try { CAR.borrador = await api.carruselBorrador(mid()); } catch {} }
  const ag = S.agenteCola && S.agenteCola.ideas, trabajando = ag && ag.estado === "trabajando" && ag.tipo === "carrusel", escribiendo = ag && ag.estado === "trabajando" && ag.tipo === "carrusel-textos";
  const B = CAR.borrador && Array.isArray(CAR.borrador.slides) && CAR.borrador.slides.length ? CAR.borrador : null;
  c.innerHTML = `<h1>Carruseles</h1><p class="sub">Contale la idea y EnClips arma el carrusel como un director de arte: la portada que frena el dedo, el texto de cada slide con tu voz, el diseño con tu marca y la descripcion. Salen las imagenes listas para subir.</p>
    <div class="resumen"><div class="res-it"><span>Referencias cargadas</span><b>${refs.length}</b><img class="obj3d" src="${emo("1f3af.png")}"></div></div>
    <div class="tarjeta"><h3>Nuevo carrusel</h3>
      <p class="sub" style="margin:0 0 10px"><b>Paso 1:</b> EnClips te escribe el texto de cada slide. <b>Paso 2:</b> lo revisas, lo cambias si queres y tocas Revisado: ahi se diseña el carrusel.</p>
      <textarea id="car-idea" class="notas" rows="3" placeholder="Ej: 5 errores que cometen los que arrancan en el gimnasio. O pega el link de un video o reel tuyo para convertirlo en carrusel.">${esc(CAR.idea)}</textarea>
      <p class="sub" style="margin:12px 0 6px">Que buscas con este carrusel</p>
      <div class="chips">${OBJ_CAR.map(([k, d]) => `<button class="chip ${CAR.objetivo === k ? "act" : ""}" data-obj="${k}" title="${esc(d)}">${k}</button>`).join("")}</div>
      <div class="fila" style="margin-top:12px"><label>Cantidad de slides<select id="car-n"><option value="auto">Que decida EnClips</option>${[5, 6, 7, 8, 10].map((n) => `<option value="${n}" ${CAR.slides == n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <button class="b" id="car-crear" ${trabajando || escribiendo ? "disabled" : ""}>${escribiendo ? '<span class="spin"></span>Escribiendo los textos...' : trabajando ? '<span class="spin"></span>Armando tu carrusel...' : B ? "&#10022; Escribir otros textos" : "&#10022; Escribir los textos"}</button></div>
      ${trabajando || escribiendo ? `<div style="margin-top:10px">${((ag.vivo || []).slice(-3)).map((v) => `<div class="vivo">${esc(v)}</div>`).join("")}</div>` : ""}</div>
    ${B && !trabajando ? `<div class="tarjeta" id="car-rev"><h3>Revisa los textos${B.titulo ? " &middot; " + esc(B.titulo) : ""}</h3><p class="sub">Cambia lo que quieras. Cuando este como te gusta, toca Revisado y EnClips diseña el carrusel con estos textos exactos.</p>
      <label class="preg"><b>Titulo</b><input id="car-tit" value="${esc(B.titulo || "")}"></label>
      ${B.slides.map((x, i) => `<label class="preg"><b>Slide ${i + 1}${i === 0 ? " (portada)" : ""}</b><textarea class="notas car-sl" rows="3">${esc(x)}</textarea></label>`).join("")}
      <div class="fila" style="gap:8px;margin:6px 0 12px"><button class="s chico" id="car-mas">+ Agregar slide</button><button class="s chico" id="car-menos">- Sacar el ultimo</button></div>
      <label class="preg"><b>Descripcion para Instagram</b><textarea class="notas" id="car-desc" rows="4">${esc(B.descripcion || "")}</textarea></label>
      <div class="fila" style="margin-top:12px;gap:8px"><button class="b" id="car-ok">&#10003; Revisado, armar carrusel</button><button class="s chico" id="car-desc-x">Descartar</button></div></div>` : ""}
    <div class="tarjeta" id="car-refs-t"><h3>Carruseles de referencia <span class="pill">${refs.length}</span></h3><p class="sub" style="margin:0 0 10px">Los que te gustan como estan hechos. EnClips los mira para copiar la forma (texto por slide, portada, ritmo); los colores y letras son los de tu marca. Son los mismos de Tu agencia &gt; Referencias.</p>${zonaCar()}${fichasCar(refs)}</div>
    ${lista.length ? `<h2 style="margin:24px 0 12px">Tus carruseles</h2>${lista.map((x) => `<div class="tarjeta car-it"><div class="fila" style="justify-content:space-between"><div><b>${esc(x.titulo)}</b><div class="sub" style="margin:2px 0 0">${x.imagenes.length} slides &middot; ${esc(x.fecha)}</div></div><div class="fila" style="gap:8px"><button class="s chico" data-carp="${esc(x.carpeta)}">Abrir carpeta</button>${x.descripcion ? `<button class="s chico" data-copiar="${esc(x.id)}">Copiar descripcion</button>` : ""}</div></div>
      <div class="car-slides">${x.imagenes.map((im) => `<img src="${furl(im)}" loading="lazy">`).join("")}</div></div>`).join("")}` : ""}`;
  c.querySelectorAll("[data-obj]").forEach((b) => (b.onclick = () => { CAR.objetivo = b.dataset.obj; c.querySelectorAll("[data-obj]").forEach((x) => x.classList.toggle("act", x === b)); }));
  ($("#car-n", c) || {}).onchange = (e) => (CAR.slides = e.target.value);
  c.querySelectorAll("[data-carp]").forEach((b) => (b.onclick = () => api.abrirCarpeta(b.dataset.carp)));
  // referencias de carrusel desde esta pantalla (mismas que Tu agencia)
  const rt = $("#car-refs-t", c), marcaR = mid(), otra = () => { if (vista === "carruseles" && !document.activeElement.matches("input,textarea")) vCarruseles(document.getElementById("contenido")); };
  rt.querySelectorAll("[data-q]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); acc(async () => { await api.agenciaQuitar(marcaR, b.dataset.q, b.dataset.n); vCarruseles(c); }); }));
  rt.querySelector("[data-elegir]").onclick = () => acc(async () => { const n = await api.agenciaArchivos(marcaR, "referencias/carruseles"); if (n) aviso("Carrusel guardado (" + n + " slides)."); vCarruseles(c); });
  const zn = rt.querySelector("[data-zona]"); zn.ondragover = (e) => { e.preventDefault(); zn.classList.add("sobre"); }; zn.ondragleave = () => zn.classList.remove("sobre");
  zn.ondrop = (e) => { e.preventDefault(); zn.classList.remove("sobre"); const rs = [...e.dataTransfer.files].map((f) => api.rutaDe(f)); acc(async () => { const n = await api.agenciaArchivos(marcaR, "referencias/carruseles", rs); if (n) aviso("Carrusel guardado (" + n + " slides)."); vCarruseles(c); }); };
  const li = rt.querySelector("[data-linkin]"), lb = rt.querySelector("[data-link]");
  lb.onclick = () => { const u = li.value.trim(); if (!u) return aviso("Pega el link.", true); li.value = ""; encolarLink(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40), () => api.agenciaLink(marcaR, "referencias/carruseles", u), async () => { aviso("Carrusel guardado."); otra(); }); };
  li.onkeydown = (e) => { if (e.key === "Enter") lb.click(); };
  c.querySelectorAll("[data-copiar]").forEach((b) => (b.onclick = () => { const x = lista.find((y) => y.id === b.dataset.copiar); api.copiar(x.descripcion); aviso("Descripcion copiada."); }));
  const ideaIn = $("#car-idea", c); ideaIn.oninput = () => (CAR.idea = ideaIn.value);
  const leerB = () => ({ titulo: $("#car-tit", c).value.trim(), slides: [...c.querySelectorAll(".car-sl")].map((x) => x.value.trim()).filter(Boolean), descripcion: $("#car-desc", c).value.trim() });
  const esperar = (tipo, fin) => { const t = setInterval(async () => { await cargar(); const st = S.agenteCola && S.agenteCola.ideas; if (!st || st.estado !== "trabajando") { clearInterval(t); await fin(st && st.estado === "listo"); } else if (vista === "carruseles" && !document.activeElement.matches("textarea,input")) vCarruseles(document.getElementById("contenido")); }, 5000); };
  ($("#car-crear", c) || {}).onclick = () => acc(async () => {
    const idea = ideaIn.value.trim(); if (!idea) return aviso("Contale la idea del carrusel.", true);
    if (B && !confirm("Ya tenes textos sin armar. Escribir otros nuevos los reemplaza. Seguir?")) return;
    const ok = await api.carruselTextos({ idea, objetivo: CAR.objetivo, slides: CAR.slides, marcaId: mid() }); if (!ok) return aviso("EnClips esta terminando otro pedido. Proba en un ratito.", true);
    CAR.borrador = null; CAR.oculto = true; aviso("Escribiendo los textos de tu carrusel: tarda un par de minutos."); await cargar(); vCarruseles(c);
    esperar("textos", async (ok2) => { CAR.oculto = false; CAR.borrador = null; if (vista === "carruseles") await vCarruseles(document.getElementById("contenido")); aviso(ok2 && CAR.borrador ? "Listo: revisa los textos y toca Revisado." : "No se pudieron escribir los textos.", !(ok2 && CAR.borrador)); });
  });
  const r = $("#car-rev", c); if (r) {
    ($("#car-mas", c) || {}).onclick = () => { CAR.borrador = { ...leerB(), slides: [...leerB().slides, ""] }; vCarruseles(c); };
    ($("#car-menos", c) || {}).onclick = () => { const b = leerB(); if (b.slides.length > 1) b.slides.pop(); CAR.borrador = b; vCarruseles(c); };
    ($("#car-desc-x", c) || {}).onclick = () => { CAR.borrador = null; CAR.oculto = true; vCarruseles(c); };
    ($("#car-ok", c) || {}).onclick = () => acc(async () => { const textos = leerB(); if (textos.slides.length < 2) return aviso("El carrusel necesita al menos 2 slides con texto.", true);
      CAR.borrador = textos; const ok = await api.carruselCrear({ idea: ideaIn.value.trim(), objetivo: CAR.objetivo, slides: textos.slides.length, marcaId: mid(), textos }); if (!ok) return aviso("EnClips esta terminando otro pedido. Proba en un ratito.", true);
      aviso("Armando tu carrusel con tus textos: tarda unos minutos. Podes seguir usando la app."); await cargar(); vCarruseles(c);
      esperar("armar", async (ok2) => { if (ok2) { CAR.borrador = null; CAR.oculto = true; api.carruselBorrador(mid(), true).catch(() => {}); } if (vista === "carruseles") vCarruseles(document.getElementById("contenido")); aviso(ok2 ? "Listo: tu carrusel esta armado." : "No se pudo armar el carrusel. Tus textos siguen aca.", !ok2); });
    });
  }
}
