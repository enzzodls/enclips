/* ===== "Tu agencia" (0.6): reemplaza "Mi marca". Todo lo que una agencia sabria de la marca + el manual que lee el editor ===== */
let AGC = { marca: "principal", d: null, sec: "negocio", sub: "metricas" };
const SECCIONES_AGC = [["negocio", "Tu negocio", "1f4bc.png"], ["voz", "Tu voz y tus videos", "1f399-fe0f.png"], ["referencias", "Referencias", "1f3af.png"], ["identidad", "Identidad visual", "1f3a8.png"], ["manual", "Manual de tu marca", "1f4d8.png"], ["competencia", "Competencia", "1f94a.png"]];
const REDES_AGC = [["instagram", "Instagram", "1f4f8.png"], ["youtube", "YouTube", "1f3a5.png"], ["tiktok", "TikTok", "1f3b5.png"]];
// 0.17.3: Mi marca como pasos (contale de vos -> lo que arma EnClips); las redes pasan a su propia seccion
const PASOS_MARCA = [["Contale de vos", ["negocio", "voz", "referencias", "identidad"]], ["Lo que arma EnClips", ["manual", "competencia"]]];
const SUB_PASO = { negocio: "Preguntas de agencia", voz: "Redes y videos tuyos", referencias: "Videos que te gustan", identidad: "Colores, letras y logo", manual: "Lo lee tu editor", competencia: "Que les funciona" };
function pasoHecho(k, d) { const r = d.respuestas || {}; if (k === "negocio") return d.preguntas.length > 0 && d.preguntas.every(([q]) => String(r[q] || "").trim()); if (k === "voz") return d.propios.length > 0; if (k === "referencias") return d.referencias.length > 0; if (k === "identidad") { const m = (S.marcas || []).find((x) => x.id === AGC.marca) || S.marca; return !!(m && m.colores); } if (k === "manual") return !!d.manual; return false; }
function vRedes(c) {
  if (!REDES_AGC.some(([k]) => k === AGC.sec)) AGC.sec = "instagram";
  c.innerHTML = `<h1>Redes</h1><p class="sub">Metricas, ideas y publicacion de cada red.</p><div class="agc-tabs">${REDES_AGC.map(([k, n, ic]) => `<button class="${AGC.sec === k ? "act" : ""}" data-sec="${k}"><img src="${emo(ic)}" alt="">${n}</button>`).join("")}</div><div class="tarjeta" id="agc-cuerpo">${cuerpoAgc(AGC.d || { preguntas: [], respuestas: {}, links: {}, referencias: [], propios: [] })}</div>`;
  c.querySelectorAll("[data-sec]").forEach((b) => (b.onclick = () => { AGC.sec = b.dataset.sec; vRedes(c); }));
  c.querySelectorAll("[data-sub]").forEach((b) => (b.onclick = () => { AGC.sub = b.dataset.sub; vRedes(c); }));
}
// redes dentro de Tu agencia: ideas, publicar y metricas (las pantallas de siempre, ahora aca adentro)
// carruseles de referencia (0.8.2): cada uno es UNA ficha con su portada y la cantidad de slides, nunca todas las imagenes sueltas
function fichasCar(xs) { return `<div class="as-thumbs car-refs">${xs.map((x) => `<div class="as-th car-ref" ${x.carpeta ? `data-carp="${esc(x.carpeta)}" title="Abrir la carpeta"` : ""}><img src="${furl(x.ruta)}" loading="lazy"><span>&#128193; ${x.cantidad} slide${x.cantidad === 1 ? "" : "s"}</span><button data-q="referencias/carruseles" data-n="${esc(x.nombre)}" title="Sacar">&times;</button></div>`).join("")}</div>`; }
function zonaCar() { return `<div class="as-zona chica" data-zona="referencias/carruseles"><span>Solta los slides de UN carrusel (se guardan juntos en una carpeta)</span><button class="s chico" data-elegir="referencias/carruseles">Elegir slides</button></div>
  <div class="fila" style="gap:8px;flex-wrap:nowrap;margin-top:8px"><input data-linkin="referencias/carruseles" placeholder="O pega el link del carrusel de Instagram (instagram.com/p/...)" style="flex:1;min-width:0"><button class="s chico" data-link="referencias/carruseles">Agregar</button></div>`; }
const REF_TIPOS = [["verticales", "Videos verticales", "Reels, TikToks o Shorts que te gustan como estan editados"], ["horizontales", "Videos horizontales", "Videos de YouTube o largos que te gustan como estan editados"], ["carruseles", "Carruseles", "Pega el link de un carrusel de Instagram o solta sus slides: cada carrusel se guarda como una carpeta"]];
const SUBS_RED = [["metricas", "Metricas y analisis"], ["ideas", "Ideas y guiones"], ["publicar", "Publicar"]];
const emo = (f) => (S && S.emojiDir ? S.emojiDir.replace(/\/$/, "") + "/" : "") + f;
vMarca = async function (c) {
  const agencia = S.plan && S.plan.cuentas > 1, ms = S.marcas || [{ id: "principal", nombre: "Mi marca" }];
  if (!ms.some((m) => m.id === AGC.marca)) AGC.marca = "principal";
  if (!SECCIONES_AGC.some(([k]) => k === AGC.sec)) AGC.sec = "negocio";
  try { AGC.d = await api.agencia(AGC.marca); } catch (e) { AGC.d = { preguntas: [], respuestas: {}, links: {}, referencias: [], propios: [], manual: "" }; }
  const d = AGC.d, r = d.respuestas || {}, hechas = Object.values(r).filter((x) => String(x || "").trim()).length;
  const progreso = Math.round(((hechas / Math.max(1, d.preguntas.length)) * 0.4 + (d.propios.length ? 0.2 : 0) + (d.referencias.length ? 0.2 : 0) + (d.manual ? 0.2 : 0)) * 100);
  const nom = (ms.find((x) => x.id === AGC.marca) || ms[0] || {}).nombre || "Mi marca", orden = PASOS_MARCA.flatMap((g) => g[1]), sigK = orden[orden.indexOf(AGC.sec) + 1], NS = Object.fromEntries(SECCIONES_AGC.map(([k, n, ic]) => [k, [n, ic]])); let nro = 0;
  c.innerHTML = `<div class="mm-cab"><div class="mm-av">${esc(nom.slice(0, 1).toUpperCase())}</div><div class="mm-tit"><h1>Mi marca</h1><p class="sub">Lo que tu editor sabe de vos. EnClips arma un manual con esto y lo lee antes de cada video.</p></div>
    <div class="mm-anillo"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--borde)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="${(94.2 * (1 - progreso / 100)).toFixed(1)}" transform="rotate(-90 18 18)"/></svg><div><b>${progreso}%</b><span>EnClips te conoce</span></div></div></div>
    ${agencia ? `<div class="tabs">${ms.map((x) => `<button class="tab ${x.id === AGC.marca ? "act" : ""}" data-m="${x.id}">${esc(x.nombre || x.id)}</button>`).join("")}<span class="fila" style="gap:8px"><input id="nm" placeholder="Nombre del cliente" style="width:190px"><button class="s chico" id="nueva">Agregar marca</button><button class="s chico" id="ren-marca">Cambiar nombre</button>${ms.length > 1 ? '<button class="s chico" id="borrar-marca" style="color:#ef4444">Borrar esta marca</button>' : ""}</span></div>` : `<div class="fila" style="gap:10px;margin:0 0 14px"><b style="font-size:17px">${esc((ms[0] || {}).nombre || "Mi marca")}</b><button class="s chico" id="ren-marca">Cambiar nombre</button></div>`}
    <div class="mm-lay"><aside class="mm-pasos">${PASOS_MARCA.map(([g, ks]) => `<div class="mm-grupo">${g}</div>` + ks.map((k) => { nro++; const ok = pasoHecho(k, d); return `<button class="mm-paso ${AGC.sec === k ? "act" : ""} ${ok ? "ok" : ""}" data-sec="${k}"><span class="n">${ok ? "&#10003;" : nro}</span><span><b>${NS[k][0]}</b><small>${SUB_PASO[k]}</small></span></button>`; }).join("")).join("")}
      <div class="mm-mini"><span>${d.propios.length} videos tuyos</span><span>${d.referencias.length} referencias</span></div></aside>
    <section><div class="tarjeta mm-panel" id="agc-cuerpo">${cuerpoAgc(d)}<div class="mm-pie"><span class="mm-guard" id="mm-guard">&#10003; Guardado</span>${sigK ? `<button class="b" data-sig="${sigK}">Siguiente: ${NS[sigK][0]} &#8594;</button>` : ""}</div></div></section></div>`;
  c.querySelectorAll("[data-sig]").forEach((b) => (b.onclick = () => { guardarAgc(c, true); AGC.sec = b.dataset.sig; vMarca(c); scrollTo(0, 0); }));
  
  c.querySelectorAll("[data-sec]").forEach((b) => (b.onclick = () => { guardarAgc(c, true); AGC.sec = b.dataset.sec; vMarca(c); }));
  c.querySelectorAll("[data-sub]").forEach((b) => (b.onclick = () => { AGC.sub = b.dataset.sub; vMarca(c); }));
  c.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { AGC.marca = b.dataset.m; marcaVista = b.dataset.m; vMarca(c); }));
  const n = $("#nueva", c); if (n) n.onclick = () => acc(async () => { const nom = $("#nm", c).value.trim(); if (!nom) return aviso("Escribi el nombre del cliente.", true); AGC.marca = marcaVista = await api.marcaNueva(nom); await cargar(); vMarca(c); });
  const rn = $("#ren-marca", c); if (rn) rn.onclick = () => { const act = (ms.find((x) => x.id === AGC.marca) || {}).nombre || "Mi marca"; const w = document.createElement("span"); w.className = "fila"; w.style.gap = "6px"; w.innerHTML = `<input id="ren-in" value="${esc(act)}" style="width:190px"><button class="b chico" id="ren-ok">Guardar</button>`; rn.replaceWith(w); const inp = $("#ren-in", c); inp.focus(); inp.select();
    const ok = () => acc(async () => { const nom = inp.value.trim(); if (!nom) return aviso("Escribi un nombre.", true); await api.marcaRenombrar(AGC.marca, nom); await cargar(); aviso("Listo: la marca se llama " + nom + "."); vMarca(c); }); ($("#ren-ok", c) || {}).onclick = ok; inp.onkeydown = (e) => { if (e.key === "Enter") ok(); }; };
  const bm = $("#borrar-marca", c); if (bm) bm.onclick = () => acc(async () => { const nom = (ms.find((x) => x.id === AGC.marca) || {}).nombre || AGC.marca; if (bm.disabled) return; bm.disabled = true; if (!confirm(`Borrar la marca "${nom}"? Se va su identidad, su agencia y sus referencias. Tus videos ya editados no se tocan.`)) return; const rb = await api.marcaBorrar(AGC.marca); AGC.marca = marcaVista = "principal"; await cargar(); aviso(rb && rb.reemplazo ? `Marca borrada. "${rb.reemplazo}" pasa a ser tu marca principal.` : "Marca borrada (queda una copia de respaldo)."); vMarca(c); });
  ligarAgc(c);
};
function cuerpoAgc(d) {
  const r = d.respuestas || {}, l = d.links || {};
  const lista = (tipo, xs) => `<div class="as-thumbs">${xs.map((x) => `<div class="as-th">${/\.(mp4|mov|m4v|webm)$/i.test(x.nombre) ? `<video src="${furl(x.ruta)}#t=0.5" muted preload="metadata"></video>` : `<img src="${furl(x.ruta)}">`}<span>${esc(x.nombre)}</span><button data-q="${tipo}" data-n="${esc(x.nombre)}" title="Sacar">&times;</button></div>`).join("")}</div>`;
  const subir = (tipo, txt) => `<div class="as-zona chica" data-zona="${tipo}"><span>${txt}</span><button class="s chico" data-elegir="${tipo}">Elegir archivos</button></div>
    <div class="fila" style="gap:8px;flex-wrap:nowrap;margin-top:8px"><input data-linkin="${tipo}" placeholder="O pega un link de Instagram, TikTok o YouTube" style="flex:1;min-width:0"><button class="s chico" data-link="${tipo}">Agregar</button></div>`;
  if (["instagram", "youtube", "tiktok"].includes(AGC.sec)) {
    if (AGC.sec === "tiktok") { setTimeout(() => pintarTikTok(), 0); return `<div id="agc-analista" class="tarjeta agc-analista"></div><div id="agc-tt"></div>`; }
    if (AGC.sub === "metricas") setTimeout(() => pintarAnalista(AGC.sec), 0);
    setTimeout(() => { const box = document.getElementById("agc-red"); if (!box) return; const red = AGC.sec, f = AGC.sub === "ideas" ? () => ideas(box, red) : AGC.sub === "publicar" ? () => vPublicar(box, "todas") : () => vMetricas(box, red); try { f(); } catch (e) { box.innerHTML = `<p class="sub">${esc(e.message)}</p>`; } }, 0);
    return `<div class="agc-subs">${SUBS_RED.map(([k, n]) => `<button class="${AGC.sub === k ? "act" : ""}" data-sub="${k}">${n}</button>`).join("")}</div>${AGC.sub === "metricas" ? '<div id="agc-analista" class="tarjeta agc-analista"></div>' : ""}<div id="agc-red" class="agc-red"></div>`;
  }
  if (AGC.sec === "competencia") { setTimeout(() => pintarCompetencia(), 0); return `<div id="agc-comp"><span class="spin"></span></div>`; }
  if (AGC.sec === "negocio") return `<h3>Tu negocio</h3><p class="sub">Lo que te preguntaria una agencia en la primera reunion. Nada es obligatorio, pero cada respuesta mejora la edicion.</p>
    <div class="agc-miclaude"><div><b>¿Ya trabajas tu marca con una IA?</b><span>No completes a mano: EnClips le pide estas respuestas a tu IA y las carga solas.</span></div><button class="b" id="agc-mc">Completar con mi IA</button></div>
    <div class="agc-mc-pasos oculto" id="agc-mc-pasos">
      <div class="agc-mc-paso"><span class="num">1</span><div><b>Copia el pedido y pegalo en tu IA</b><span>Mejor en el chat o proyecto donde ya trabajas tu marca, asi responde con lo que ya sabe de vos.</span><div class="fila" style="margin-top:8px"><button class="s chico" id="agc-mc-copiar">Copiar pedido</button></div></div></div>
      <div class="agc-mc-paso"><span class="num">2</span><div><b>Pega aca lo que te respondio</b><textarea class="notas" id="agc-mc-resp" rows="5" placeholder="Pega la respuesta completa de tu IA"></textarea><div class="fila" style="margin-top:8px"><button class="b chico" id="agc-mc-cargar">Cargar respuestas</button></div></div></div>
    </div>
    <div class="mm-preg">${d.preguntas.map(([k, p, ej]) => { const v = String(r[k] || "").trim(); return `<div class="mm-pr ${v ? "lleno" : ""}"><div class="mm-prc" data-pr="${k}"><span class="chk">${v ? "&#10003;" : ""}</span><span class="t"><b>${esc(p)}</b><span class="resu">${v ? esc(v) : "Sin responder"}</span></span><span class="fl">&#9656;</span></div><div class="mm-prb"><textarea class="notas" data-r="${k}" rows="4" placeholder="${esc(ej)}">${esc(r[k] || "")}</textarea><span class="mm-ej">Se guarda solo cuando tocas afuera</span></div></div>`; }).join("")}</div>`;
  if (AGC.sec === "voz") return `<h3>Tu voz y tus videos</h3><p class="sub">Tus redes y 2 a 5 videos tuyos que te representen. EnClips los mira para aprender como hablas, tu ritmo y tu energia.</p>
    <div class="agc-links">${[["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["web", "Web o link de la bio"]].map(([k, n]) => `<label>${n}<input data-l="${k}" value="${esc(l[k] || "")}" placeholder="${k === "web" ? "https://..." : "@usuario o link"}"></label>`).join("")}</div>
    <div class="fila" style="margin:10px 0 18px"><button class="s chico" id="agc-guardar">Guardar links</button></div>
    <h3>Videos tuyos</h3>${subir("propios", "Solta videos tuyos (los que mas te gustan o mejor funcionaron)")}${lista("propios", d.propios)}`;
  if (AGC.sec === "referencias") return `<h3>Referencias de tu marca</h3><p class="sub">Videos de otros que te gustan como estan editados. Se usan en TODOS tus videos (ademas de la referencia que sumes en cada uno).</p>
    ${REF_TIPOS.map(([k, n, txt]) => `<h3 style="margin-top:18px">${n} <span class="pill">${(d.refs && d.refs[k] || []).length}</span></h3>${k === "carruseles" ? zonaCar() + fichasCar((d.refs && d.refs[k]) || []) : subir("referencias/" + k, txt) + lista("referencias/" + k, (d.refs && d.refs[k]) || [])}`).join("")}`;
  if (AGC.sec === "identidad") { setTimeout(() => { const box = document.getElementById("agc-ident"); if (box) { const m = (S.marcas || []).find((x) => x.id === AGC.marca) || S.marca; box.innerHTML = formMarca(m && m.colores ? m : null); ligarMarca(box, () => vMarca(document.getElementById("contenido")), AGC.marca); } }, 0); return `<h3>Identidad visual</h3><p class="sub">Colores, letras y logo. Se usan en todos tus videos.</p><div id="agc-ident"></div>`; }
  return `<h3>Manual de tu marca</h3><p class="sub">Lo escribe el director creativo de tu agencia mirando todo lo que cargaste. El editor lo lee antes de cada video. Volve a armarlo cuando sumes informacion.</p>
    <div class="fila" style="margin-bottom:14px"><button class="b" id="agc-armar" ${d.armando ? "disabled" : ""}>${d.armando ? '<span class="spin"></span>Armando el manual (unos minutos)...' : d.manual ? "Volver a armar el manual" : "Armar el manual de mi marca"}</button>${d.error ? `<span class="pill">${esc(d.error)}</span>` : ""}</div>
    ${d.manual ? `<div class="agc-manual">${mdHtml(d.manual)}</div>` : `<p class="sub">Todavia no hay manual. Completa tu negocio, sumá tus videos y referencias, y tocá el boton.</p>`}`;
}
function guardarAgc(c, silencioso) {
  const respuestas = {}, links = {};
  c.querySelectorAll("[data-r]").forEach((x) => (respuestas[x.dataset.r] = x.value));
  c.querySelectorAll("[data-l]").forEach((x) => (links[x.dataset.l] = x.value));
  const datos = {}; if (Object.keys(respuestas).length) datos.respuestas = { ...(AGC.d.respuestas || {}), ...respuestas }; if (Object.keys(links).length) datos.links = { ...(AGC.d.links || {}), ...links };
  if (!Object.keys(datos).length) return Promise.resolve();
  return api.agenciaGuardar(AGC.marca, datos).then(() => { Object.assign(AGC.d, datos); if (!silencioso) aviso("Guardado. Tu agencia ya lo sabe."); });
}
function ligarAgc(c) {
  c.querySelectorAll("[data-pr]").forEach((h) => (h.onclick = () => { const pr = h.parentElement, ab = !pr.classList.contains("abierta"); c.querySelectorAll(".mm-pr.abierta").forEach((x) => x.classList.remove("abierta")); if (ab) { pr.classList.add("abierta"); const t = pr.querySelector("textarea"); t.focus(); } }));
  const marcarGuardado = () => { const g = $("#mm-guard", c); if (!g) return; g.classList.add("si"); clearTimeout(marcarGuardado.t); marcarGuardado.t = setTimeout(() => g.classList.remove("si"), 1500); };
  c.querySelectorAll("[data-r],[data-l]").forEach((t) => (t.onchange = () => guardarAgc(c, true).then(() => { marcarGuardado(); const pr = t.closest(".mm-pr"); if (pr) { const v = t.value.trim(); pr.classList.toggle("lleno", !!v); pr.querySelector(".chk").innerHTML = v ? "&#10003;" : ""; pr.querySelector(".resu").textContent = v || "Sin responder"; } }).catch((e) => aviso(e.message, true))));
  const g = $("#agc-guardar", c); if (g) g.onclick = () => acc(() => guardarAgc(c));
  // Completar con mi IA: el cliente le pide las respuestas a SU IA (donde ya trabaja su marca) y las pega aca
  const mc = $("#agc-mc", c); if (mc) {
    mc.onclick = () => $("#agc-mc-pasos", c).classList.toggle("oculto");
    const pedido = () => `Soy duenio de una marca y uso EnClips, mi agencia de contenido. Necesito que respondas estas preguntas sobre MI marca con todo lo que ya sabes de mi (de esta conversacion, este proyecto o lo que te conte antes). Si algo no lo sabes, deja la respuesta vacia: no inventes.\n\nResponde SOLO con este formato, una pregunta por bloque, copiando la clave entre corchetes tal cual:\n\n${AGC.d.preguntas.map(([k, p]) => `[${k}] ${p}\nRespuesta: `).join("\n\n")}`;
    ($("#agc-mc-copiar", c) || {}).onclick = () => { api.copiar(pedido()); aviso("Pedido copiado. Pegalo en tu IA."); };
    ($("#agc-mc-cargar", c) || {}).onclick = () => acc(async () => {
      const txt = $("#agc-mc-resp", c).value; const claves = AGC.d.preguntas.map(([k]) => k); let n = 0;
      const partes = txt.split(/\[([a-z0-9_\-]+)\]/i);
      for (let i = 1; i < partes.length; i += 2) { const k = partes[i]; if (!claves.includes(k)) continue;
        const cuerpo = partes[i + 1] || "", m = cuerpo.match(/Respuesta:\s*([\s\S]*)/i), v = (m ? m[1] : cuerpo.split("\n").slice(1).join("\n")).trim();
        if (!v) continue; const ta = c.querySelector(`[data-r="${k}"]`); if (ta) { ta.value = v; n++; } }
      if (!n) return aviso("No encontre respuestas en ese texto. Pega la respuesta completa de tu IA, con las claves entre corchetes.", true);
      await guardarAgc(c, true); $("#agc-mc-pasos", c).classList.add("oculto"); aviso(`Listo: se cargaron ${n} respuestas. Revisalas y cambia lo que quieras.`);
    });
  }
  c.querySelectorAll("[data-elegir]").forEach((b) => (b.onclick = () => acc(async () => { const n = await api.agenciaArchivos(AGC.marca, b.dataset.elegir); if (n) aviso(n + " archivo(s) agregado(s)."); vMarca(c); })));
  c.querySelectorAll("[data-zona]").forEach((z) => { z.ondragover = (e) => { e.preventDefault(); z.classList.add("sobre"); }; z.ondragleave = () => z.classList.remove("sobre");
    z.ondrop = (e) => { e.preventDefault(); z.classList.remove("sobre"); const rs = [...e.dataTransfer.files].map((f) => api.rutaDe(f)); acc(async () => { await api.agenciaArchivos(AGC.marca, z.dataset.zona, rs); vMarca(c); }); }; });
  c.querySelectorAll("[data-link]").forEach((b) => (b.onclick = () => { const i = c.querySelector(`[data-linkin="${b.dataset.link}"]`), u = i.value.trim(); if (!u) return aviso("Pega el link.", true); i.value = ""; const marca = AGC.marca, tipo = b.dataset.link;
    encolarLink(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40), () => api.agenciaLink(marca, tipo, u), async () => { aviso("Agregado."); if (vista === "marca" && AGC.marca === marca && !document.activeElement.matches("input,textarea")) vMarca(document.getElementById("contenido")); }); }));
  c.querySelectorAll("[data-linkin]").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") c.querySelector(`[data-link="${i.dataset.linkin}"]`).click(); }));
  c.querySelectorAll("[data-q]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); acc(async () => { await api.agenciaQuitar(AGC.marca, b.dataset.q, b.dataset.n); vMarca(c); }); }));
  c.querySelectorAll(".car-ref[data-carp]").forEach((b) => (b.onclick = () => api.abrirCarpeta(b.dataset.carp)));
  const a = $("#agc-armar", c); if (a) a.onclick = () => acc(async () => { await guardarAgc(c, true); const ok = await api.agenciaManual(AGC.marca); if (!ok) return aviso("Ya se esta armando.", true); aviso("Armando el manual: tarda unos minutos. Podes seguir usando la app.");
    vMarca(c); const t = setInterval(async () => { const d = await api.agencia(AGC.marca); if (!d.armando) { clearInterval(t); if (vista === "marca") vMarca(document.getElementById("contenido")); aviso(d.manual ? "Listo: el manual de tu marca esta armado." : "No se pudo armar el manual.", !d.manual); } }, 4000); });
}

/* analista de contenido: informe de agencia sobre lo que se publico */
async function pintarAnalista(red) {
  const box = document.getElementById("agc-analista"); if (!box) return;
  let e = {}; try { e = await api.analisisRed(red); } catch {}
  const nom = red === "youtube" ? "YouTube" : red === "tiktok" ? "TikTok" : "Instagram";
  box.innerHTML = `<div class="fila" style="justify-content:space-between"><div><h3>Tu estratega de contenido</h3><p class="sub" style="margin:4px 0 0">Mira tus numeros reales de ${nom} y te dice que funciono, que no, que dejar de hacer, que hacer mas y que multiplicar.${e.fecha ? " Ultimo informe: " + new Date(e.fecha).toLocaleDateString("es-AR") + "." : ""}</p></div>
    <button class="b" id="an-correr" ${e.analizando ? "disabled" : ""}>${e.analizando ? '<span class="spin"></span>Analizando (unos minutos)...' : e.informe ? "Actualizar el informe" : "Analizar mi contenido"}</button></div>
    ${e.error ? `<p class="sub as-mal">${esc(e.error)}</p>` : ""}${e.informe ? `<div class="agc-manual" style="margin-top:14px">${mdHtml(e.informe)}</div>` : ""}`;
  const b = document.getElementById("an-correr"); if (b) b.onclick = () => acc(async () => { await api.analizarRed(red, AGC.marca); aviso("Analizando tu contenido: tarda unos minutos. Podes seguir usando la app.");
    const t = setInterval(async () => { const x = await api.analisisRed(red); if (!x.analizando) { clearInterval(t); pintarAnalista(red); aviso(x.informe ? "Listo: tu informe esta armado." : "No se pudo analizar: " + (x.error || ""), !x.informe); } else pintarAnalista(red); }, 5000); });
}

/* TikTok dentro de Tu agencia: conectar, tus videos con sus numeros y el estratega */
async function pintarTikTok() {
  const box = document.getElementById("agc-tt"); if (!box) return;
  const cs = (S.cuentas || []).filter((x) => x.red === "tiktok");
  if (!cs.length) { document.getElementById("agc-analista").style.display = "none";
    box.innerHTML = `<div class="tarjeta"><h3>Conecta tu TikTok</h3><p class="sub">Para ver que videos funcionaron, que tu estratega te diga que hacer y publicar desde EnClips. Mientras TikTok aprueba la app de EnClips, lo que se publique queda en privado.</p><button class="b" id="tt-con">Conectar TikTok</button></div>`;
    document.getElementById("tt-con").onclick = () => acc(async () => { const b = document.getElementById("tt-con"); b.disabled = true; b.innerHTML = '<span class="spin"></span>Se abrio TikTok en tu navegador...'; try { await api.conectarRed("tiktok"); await cargar(); aviso("TikTok conectado."); pintarTikTok(); } catch (e) { b.disabled = false; b.textContent = "Conectar TikTok"; throw new Error(/FALTA_CONECTAR_TIKTOK/.test(e.message) ? "La conexion con TikTok todavia no esta habilitada en EnClips." : e.message); } });
    return; }
  pintarAnalista("tiktok");
  box.insertAdjacentHTML("beforebegin", "");
  setTimeout(() => { if (!document.getElementById("tt-pub-b")) { const b = document.createElement("div"); b.className = "fila"; b.style.margin = "0 0 14px"; b.innerHTML = '<button class="b" id="tt-pub-b">Publicar en TikTok</button>'; box.parentNode.insertBefore(b, box); b.firstChild.onclick = () => { const z = document.createElement("div"); box.innerHTML = ""; box.appendChild(z); vPublicar(z, "todas"); }; } }, 0);
  box.innerHTML = cs.map((c) => `<div class="tarjeta" id="tt-${c.id}"><h3>TikTok &middot; ${esc(c.nombre)}</h3><p class="sub"><span class="spin"></span>Leyendo tus videos...</p></div>`).join("");
  for (const c of cs) { try { const m = await api.metricas(c.id, false), prom = m.videos.length ? m.videos.reduce((a, v) => a + v.vistas, 0) / m.videos.length : 0;
      document.getElementById("tt-" + c.id).innerHTML = `<h3>TikTok &middot; ${esc(c.nombre)}</h3><div class="resumen"><div class="res-it"><span>Seguidores</span><b>${m.seguidores ?? "-"}</b></div><div class="res-it"><span>Videos leidos</span><b>${m.videos.length}</b></div><div class="res-it"><span>Vistas promedio</span><b>${Math.round(prom).toLocaleString("es-AR")}</b></div></div>
        <table class="tabla"><tr><th></th><th>Video</th><th>Vistas</th><th>Me gusta</th><th>Coment.</th><th>Compart.</th><th>vs promedio</th></tr>${m.videos.map((v) => `<tr><td>${v.portada ? `<img src="${esc(v.portada)}" style="width:44px;height:58px;object-fit:cover;border-radius:8px">` : ""}</td><td>${esc((v.titulo || "").slice(0, 70))}</td><td>${v.vistas.toLocaleString("es-AR")}</td><td>${v.likes}</td><td>${v.comentarios}</td><td>${v.compartidos}</td><td><b>${prom ? (v.vistas / prom).toFixed(1) + "x" : "-"}</b></td></tr>`).join("")}</table>`;
    } catch (e) { document.getElementById("tt-" + c.id).innerHTML = `<h3>TikTok &middot; ${esc(c.nombre)}</h3><p class="sub as-mal">${esc(e.message)}</p>`; } }
}

/* Competencia: directos y aspiracionales + analista cada X dias */

// Tablero de competencia (tanda 3): baja los videos publicos de cada competidor y muestra que formato y que gancho le funciona (vistas vs su mediana)
async function pintarTableroComp() {
  const box = document.getElementById("comp-tab"); if (!box) return; const t = await api.competenciaTablero(AGC.marca), F = t.filas || [];
  const barra = (g) => `<div class="fila" style="gap:8px;margin:3px 0;font-size:13px"><span style="min-width:120px">${esc(g.nombre)}</span><span style="flex:1;background:rgba(255,255,255,.06);border-radius:6px;height:14px;position:relative"><span style="position:absolute;inset:0 auto 0 0;width:${Math.min(100, g.vecesMediana * 33)}%;background:var(--acento,#B9F23B);border-radius:6px"></span></span><span style="min-width:150px">x${String(g.vecesMediana).replace(".", ",")} &middot; ${g.videos} videos &middot; ${g.ganadores} ganadores</span></div>`;
  box.innerHTML = `<div class="tarjeta"><div class="cab"><div><h3>Que le funciona a tu competencia</h3><span class="sub" style="margin:0;font-size:13px">Cada video contra la mediana de vistas de su propia cuenta: x2 o mas = ganador. Solo datos publicos.${t.fecha ? " &middot; " + new Date(t.fecha).toLocaleString("es-AR") : ""}</span></div><button class="s" id="comp-bajar" ${t.bajando ? "disabled" : ""}>${t.bajando ? '<span class="spin"></span>' + esc(t.fase || "Bajando...") : F.length ? "Actualizar" : "Bajar sus videos"}</button></div>
    ${t.error ? `<p class="sub as-mal">${esc(t.error)}</p>` : ""}${(t.notas || []).length ? `<p class="sub" style="font-size:12px">${t.notas.map(esc).join(" &middot; ")}</p>` : ""}
    ${F.length ? `<div class="fila" style="align-items:flex-start;gap:24px;margin-top:10px"><div style="flex:1;min-width:280px"><h4 style="margin:0 0 6px">Por formato</h4>${(t.porTipo || []).map(barra).join("")}</div><div style="flex:1;min-width:280px"><h4 style="margin:0 0 6px">Por duracion</h4>${(t.porLargo || []).filter((g) => g.nombre).map(barra).join("")}</div></div>
    <h4 style="margin:16px 0 6px">Ganchos ganadores</h4><div style="overflow:auto"><table style="width:100%;font-size:13px;border-collapse:collapse"><tr style="opacity:.6;text-align:left"><th>x mediana</th><th>Gancho</th><th>Formato</th><th>Quien</th><th>Vistas</th></tr>${(t.ganadores || []).map((f) => `<tr style="border-top:1px solid rgba(255,255,255,.08)"><td><b>x${String(f.veces).replace(".", ",")}</b></td><td>${f.link ? `<a href="#" data-l="${esc(f.link)}">${esc(f.gancho || f.titulo || "-")}</a>` : esc(f.gancho || "-")}</td><td>${esc(f.tipo)}${f.largo ? " &middot; " + esc(f.largo) : ""}</td><td>${esc(f.competidor)} &middot; ${esc(f.red)}</td><td>${Number(f.vistas).toLocaleString("es-AR")}</td></tr>`).join("") || '<tr><td colspan="5" class="sub">Ningun video llega a x2 todavia.</td></tr>'}</table></div>` : `<p class="sub">Toca "Bajar sus videos": en un par de minutos ves sus mejores ganchos y formatos, sin gastar.</p>`}</div>`;
  box.querySelectorAll("[data-l]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); api.abrirLink(a.dataset.l); }));
  document.getElementById("comp-bajar").onclick = () => acc(async () => { await api.competenciaBajar(AGC.marca); const iv = setInterval(async () => { const x = await api.competenciaTablero(AGC.marca); if (!document.getElementById("comp-tab")) return clearInterval(iv); if (!x.bajando) { clearInterval(iv); pintarTableroComp(); } else { const b = document.getElementById("comp-bajar"); if (b) b.innerHTML = '<span class="spin"></span>' + esc(x.fase || "Bajando..."); } }, 4000); pintarTableroComp(); });
}
async function pintarCompetencia() {
  const box = document.getElementById("agc-comp"); if (!box) return;
  const e = await api.competencia(AGC.marca), L = e.lista || [];
  const fila = (c, i) => `<div class="comp-it" data-i="${i}"><input data-k="nombre" value="${esc(c.nombre)}" placeholder="Nombre o marca"><select data-k="tipo"><option value="directo" ${c.tipo === "directo" ? "selected" : ""}>Competidor directo</option><option value="aspiracional" ${c.tipo === "aspiracional" ? "selected" : ""}>Hace lo que quiero hacer</option></select>
    <input data-k="instagram" value="${esc(c.instagram)}" placeholder="@instagram"><input data-k="tiktok" value="${esc(c.tiktok)}" placeholder="@tiktok"><input data-k="youtube" value="${esc(c.youtube)}" placeholder="@canal de YouTube"><input data-k="web" value="${esc(c.web)}" placeholder="Web o link de la bio"><button class="cola-x" data-del="${i}" title="Sacar">&times;</button></div>`;
  box.innerHTML = `<h3>Tu competencia</h3><p class="sub">Los que hacen lo mismo que vos y los que hacen lo que te gustaria hacer. Tu analista estudia sus videos que mas funcionan, sus anuncios activos, lo que venden, sus landings y si estan lanzando algo, y te dice como mejorar tu marca.</p>
    <div id="comp-lista">${(L.length ? L : [{ nombre: "", tipo: "directo", instagram: "", tiktok: "", youtube: "", web: "" }]).map(fila).join("")}</div>
    <div class="fila" style="margin:10px 0 16px"><button class="s chico" id="comp-mas">+ Agregar competidor</button>
      <label class="fila" style="gap:8px">Analizar cada<select id="comp-frec">${[3, 7, 14, 30].map((d) => `<option value="${d}" ${e.frecuenciaDias == d ? "selected" : ""}>${d} dias</option>`).join("")}</select></label>
      <button class="s" id="comp-guardar">Guardar</button>
      <button class="b" id="comp-analizar" ${e.analizando ? "disabled" : ""}>${e.analizando ? '<span class="spin"></span>' + esc(e.fase || "Analizando...") : "Analizar ahora"}</button></div>
    ${e.error ? `<p class="sub as-mal">${esc(e.error)}</p>` : ""}
    <div id="comp-tab"></div>
    ${e.informe ? `<div class="tarjeta"><div class="sub" style="margin:0 0 8px">Ultimo informe${e.ultimo ? " &middot; " + new Date(e.ultimo).toLocaleDateString("es-AR") : ""}${e.frecuenciaDias ? ` &middot; el proximo sale solo en ${e.frecuenciaDias} dias` : ""}</div><div class="agc-manual">${mdHtml(e.informe)}</div></div>` : `<p class="sub">Todavia no hay informe. Agrega a tu competencia y toca Analizar ahora.</p>`}`;
  pintarTableroComp();
  const leerL = () => [...box.querySelectorAll(".comp-it")].map((r) => Object.fromEntries([...r.querySelectorAll("[data-k]")].map((x) => [x.dataset.k, x.value]))).filter((c) => c.nombre.trim());
  const guardarC = (silencio) => api.competenciaGuardar(AGC.marca, { lista: leerL(), frecuenciaDias: +document.getElementById("comp-frec").value }).then(() => { if (!silencio) aviso("Guardado."); });
  document.getElementById("comp-mas").onclick = () => { document.getElementById("comp-lista").insertAdjacentHTML("beforeend", fila({ nombre: "", tipo: "directo", instagram: "", tiktok: "", youtube: "", web: "" }, box.querySelectorAll(".comp-it").length)); };
  box.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { b.closest(".comp-it").remove(); }));
  document.getElementById("comp-guardar").onclick = () => acc(() => guardarC());
  document.getElementById("comp-analizar").onclick = () => acc(async () => { await guardarC(true); await api.competenciaAnalizar(AGC.marca); aviso("Tu analista esta estudiando a la competencia: tarda varios minutos. Podes seguir usando la app.");
    const t = setInterval(async () => { const x = await api.competencia(AGC.marca); if (!x.analizando) { clearInterval(t); if (AGC.sec === "competencia") pintarCompetencia(); aviso(x.error ? "No se pudo: " + x.error : "Listo: tu informe de competencia esta armado.", !!x.error); } else { const b = document.getElementById("comp-analizar"); if (b) b.innerHTML = '<span class="spin"></span>' + esc(x.fase || "Analizando..."); } }, 5000); });
}
