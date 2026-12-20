// Página tras el pago: enseña la vela con el diseño elegido, da su enlace y espera a que aparezca en el altar.
(async function () {
  const D = window.Velario, E = window.VelarioEscena;
  const T = Object.assign({
    sinPago: "No encontramos el pago. Si has pagado, escríbenos y lo revisamos.", copiado: "Copiado",
    ya: "Tu vela ya está en el altar.", wa: u => "He encendido una vela por ti: " + u
  }, D.T.gracias || {});
  const $ = id => document.getElementById(id);
  const p = D.pedido() || { tipo: "dia", d: D.DEF.dia };
  let v = Object.assign({ id: "nueva", tipo: p.tipo, frac: 1 }, p.d);
  const esc = new E.Escena($("escena"), { alto: w => w < 560 ? Math.round(w * 1.05) : 520, pintar: (x, w, h, dpr) => E.pintarCerca(x, w, h, dpr, D.opciones(v), v) });
  const s = new URLSearchParams(location.search).get("s");
  if (!s) { $("estado").textContent = T.sinPago; return; }
  const id = await D.idDeSesion(s);
  D.marcarComprada(id);
  // La vela se ve ya en el altar y en su página desde este navegador, aunque la sincronización tarde unos minutos.
  if (!(await D.cargar().catch(() => ({ velas: [] }))).velas?.some(x => x.id === id)) D.guardarPendiente(id, p.tipo, p.d);
  const url = new URL("vela.html?id=" + id, location.href).href;
  $("enlace").value = url;
  $("copiar").onclick = async () => { try { await navigator.clipboard.writeText(url); $("copiar").textContent = T.copiado; } catch (e) { $("enlace").select(); } };
  $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(T.wa(url));
  // Comprueba cada 30 s si la vela ya está en el altar; cuando está, se dibuja con su nombre grabado.
  for (let i = 0; i < 40; i++) {
    const r = (await D.activas()).find(x => x.id === id && !x.pendiente);
    if (r) { $("estado").textContent = T.ya; v = r; esc.rehacer({}); return; }
    await new Promise(r => setTimeout(r, 30000));
  }
})();
