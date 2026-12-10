// window.api de EnClips en el navegador: la misma interfaz que el preload de Electron,
// pero cada llamada viaja al motor que corre en la compu del cliente (http://127.0.0.1:47821).
(() => {
  const MOTOR = "http://127.0.0.1:47821";
  window.__MOTOR = MOTOR;
  window.__archivo = (p) => MOTOR + "/archivo/" + encodeURIComponent(String(p));
  const plataforma = /Mac/i.test(navigator.platform || navigator.userAgent) ? "darwin" : /Win/i.test(navigator.platform || navigator.userAgent) ? "win32" : "linux";
  const resolver = async (v) => (v && typeof v.then === "function" ? resolver(await v) : Array.isArray(v) ? Promise.all(v.map(resolver)) : v);
  const call = async (n, ...a) => {
    const args = await resolver(a);
    let r;
    try { r = await (await fetch(MOTOR + "/ipc/" + encodeURIComponent(n), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(args) })).json(); }
    catch (e) { avisarMotor(false); throw new Error("EnClips no esta prendido en tu compu. Abri Claude y volve a intentar."); }
    if (!r.ok) throw new Error(r.error); return r.v;
  };
  const oyentes = { log: [], novedad: [], "plan-cambio": [] };
  function eventos() {
    const es = new EventSource(MOTOR + "/eventos");
    es.onopen = () => avisarMotor(true);
    es.onmessage = (m) => { try { const { canal, dato } = JSON.parse(m.data); (oyentes[canal] || []).forEach((fn) => fn(dato)); } catch {} };
    es.onerror = () => { avisarMotor(false); es.close(); fetch(MOTOR + "/salud").then((r) => r.json()).then((x) => { if (x && x.modo === "instalador") location.reload(); }).catch(() => {}); setTimeout(eventos, 3000); };
  }
  // cartel cuando el motor no responde (Claude cerrado o EnClips sin instalar)
  let instalando = false;
  function avisarMotor(vivo) {
    if (instalando) return;
    let c = document.getElementById("enclips-sin-motor");
    if (vivo) { try { localStorage.setItem("enclips-instalado", "1"); } catch {} if (c) c.remove(); return; }
    if (c || !document.body) return;
    c = document.createElement("div"); c.id = "enclips-sin-motor";
    c.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(20,20,22,.82);font:16px/1.5 Inter,system-ui,sans-serif;color:#fff";
    const ya = localStorage.getItem("enclips-instalado") === "1";
    c.innerHTML = '<div style="max-width:480px;padding:32px;border-radius:18px;background:#1E1E20;text-align:left"><h2 style="margin:0 0 8px;font-size:22px;text-align:center">EnClips esta apagado</h2><p style="margin:0 0 14px;text-align:center;opacity:.75">' + (ya ? "Ya lo tenes instalado: solo hay que prenderlo." : "Si ya lo instalaste, prendelo asi:") + '</p><ol style="margin:0 0 14px;padding-left:20px;line-height:1.7"><li>Abri <b>Claude</b> y entra a la pestana <b>Code</b>.</li><li>Pega este comando y apreta Enter:</li></ol><div style="display:flex;gap:8px;margin:0 0 14px"><code style="flex:1;background:#111;border-radius:10px;padding:10px 12px;font-size:15px">/enclips:abrir</code><button id="enclips-copiar" style="border:0;border-radius:10px;background:#0A84FF;color:#fff;font-weight:600;padding:0 16px;cursor:pointer">Copiar</button></div><p style="margin:0 0 14px;opacity:.75;font-size:14px">Si el navegador te pregunto por la <b>red local</b>, toca Permitir. Si lo bloqueaste: candado a la izquierda de la direccion &gt; Configuracion del sitio &gt; Red local &gt; Permitir, y recarga.</p><p style="margin:0;text-align:center;opacity:.6;font-size:13px">Buscando EnClips... esta pantalla se va sola.</p>' + (ya ? "" : '<p style="margin:10px 0 0;text-align:center"><a href="/instalar/" target="_blank" style="color:#7CC4FF">Nunca lo instalaste? Como instalar EnClips</a></p>') + '</div>';
    setTimeout(() => { const b = document.getElementById("enclips-copiar"); if (b) b.onclick = () => navigator.clipboard.writeText("/enclips:abrir").then(() => (b.textContent = "Copiado")); }, 0);
    document.body.appendChild(c);
  }
  // archivo arrastrado a la web: se copia al motor y se usa su ruta local (como hacia Electron)
  const rutaDe = (file) => fetch(MOTOR + "/subir?nombre=" + encodeURIComponent(file.name), { method: "PUT", body: file }).then((r) => r.json()).then((r) => { if (!r.ok) throw new Error(r.error); return r.v; });

  const api = {
    onLog: (fn) => oyentes.log.push(fn), onNovedad: (fn) => oyentes.novedad.push(fn), onPlan: (fn) => oyentes["plan-cambio"].push(() => fn()),
    rutaDe, temaVentana: () => Promise.resolve({ ok: true }), plataforma, __medir: () => call("__medir"),
  };
  window.api = new Proxy(api, { get: (t, k) => (k in t ? t[k] : typeof k === "string" ? (...a) => call(k, ...a) : undefined) });
  const listo = (fn) => (document.body ? fn() : addEventListener("DOMContentLoaded", fn));
  // primera vez: el motor todavia no esta instalado y espera la cuenta (lo baja EnClips solo con mail verificado)
  function pantallaInstalador() {
    instalando = true; const v = document.getElementById("enclips-sin-motor"); if (v) v.remove();
    const c = document.createElement("div"); c.id = "enclips-instalador";
    c.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#F5F5F7;font:16px/1.5 Inter,system-ui,sans-serif;color:#1D1D1F";
    c.innerHTML = '<div style="width:420px;max-width:92vw;padding:34px;border-radius:20px;background:#fff;box-shadow:0 12px 40px rgba(0,0,0,.08);text-align:center"><img src="/icon-192.png" style="width:64px;height:64px;border-radius:16px"><h2 style="margin:14px 0 6px;font-size:24px">Termina de instalar EnClips</h2><p id="ei-tx" style="margin:0 0 18px;color:#6E6E73">Entra con tu mail. Usa el mismo con el que pagaste: tu plan se activa solo.</p><div id="ei-paso1"><input id="ei-mail" type="email" placeholder="tu@mail.com" style="width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #D2D2D7;border-radius:12px;font:inherit"><button id="ei-b1" style="margin-top:12px;width:100%;padding:13px;border:0;border-radius:12px;background:#0A84FF;color:#fff;font:600 16px Inter,system-ui,sans-serif;cursor:pointer">Mandame el codigo</button></div><div id="ei-paso2" style="display:none"><input id="ei-cod" inputmode="numeric" maxlength="6" placeholder="Codigo de 6 numeros" style="width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #D2D2D7;border-radius:12px;font:inherit;text-align:center;letter-spacing:.2em"><button id="ei-b2" style="margin-top:12px;width:100%;padding:13px;border:0;border-radius:12px;background:#0A84FF;color:#fff;font:600 16px Inter,system-ui,sans-serif;cursor:pointer">Entrar e instalar</button></div><div id="ei-paso3" style="display:none"><div style="height:10px;background:#E5E5EA;border-radius:99px;overflow:hidden"><div id="ei-barra" style="height:100%;width:0;background:#0A84FF;transition:width .4s"></div></div><p id="ei-etapa" style="margin:12px 0 0;color:#6E6E73">Preparando...</p></div><p id="ei-err" style="color:#FF453A;margin:12px 0 0"></p></div>';
    document.body.appendChild(c);
    const $ = (i) => document.getElementById(i), err = (m) => ($("ei-err").textContent = m || "");
    const post = (r, b) => fetch(MOTOR + r, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((x) => x.json());
    $("ei-b1").onclick = async () => { err(); $("ei-b1").disabled = true; const r = await post("/codigo", { email: $("ei-mail").value }).catch((e) => ({ motivo: e.message })); $("ei-b1").disabled = false; if (!r.ok) return err(r.motivo); $("ei-paso1").style.display = "none"; $("ei-paso2").style.display = ""; $("ei-tx").textContent = "Te mandamos un codigo de 6 numeros a tu mail."; $("ei-cod").focus(); };
    $("ei-b2").onclick = async () => { err(); $("ei-b2").disabled = true; const r = await post("/entrar", { codigo: $("ei-cod").value }).catch((e) => ({ motivo: e.message })); $("ei-b2").disabled = false; if (!r.ok) return err(r.motivo); $("ei-paso2").style.display = "none"; $("ei-paso3").style.display = ""; $("ei-tx").textContent = "EnClips se esta instalando en tu compu. Puede tardar unos minutos: no cierres Claude."; seguir(); };
    async function seguir() {
      const p = await fetch(MOTOR + "/progreso").then((x) => x.json()).catch(() => null);
      if (!p) { const s = await fetch(MOTOR + "/salud").then((x) => x.json()).catch(() => null); if (s && s.modo !== "instalador") return location.reload(); return setTimeout(seguir, 1500); }
      $("ei-barra").style.width = (p.pct || 0) + "%"; $("ei-etapa").textContent = p.etapa || ""; if (p.error) err(p.error + " Cerra Claude, abrilo de nuevo y volve a esta pagina.");
      setTimeout(seguir, 1200);
    }
  }
  fetch(MOTOR + "/salud").then((r) => r.json()).then((s) => { if (s && s.modo === "instalador") listo(pantallaInstalador); else { avisarMotor(true); eventos(); } })
    .catch(() => { listo(() => avisarMotor(false)); eventos(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
})();
