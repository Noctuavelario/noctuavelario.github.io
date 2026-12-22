// Página tras el pago: la vela aparece al momento en el altar, con su ficha abierta, y se da su enlace para compartirla.
(async function () {
  const D = window.Velario, E = window.VelarioEscena;
  const T = Object.assign({
    sinPago: "No encontramos el pago. Si has pagado, escríbenos y lo revisamos.", copiado: "Copiado",
    sinPagoTitulo: "Así será tu vela", sinPagoBoton: "Encender esta vela",
    ya: "Tu vela ya está en el altar.", wa: u => "He encendido una vela por ti: " + u
  }, D.T.gracias || {});
  const $ = id => document.getElementById(id);
  const p = D.pedido() || { tipo: "dia", d: D.DEF.dia };
  const s = new URLSearchParams(location.search).get("s");
  if (!s) {
    // Sin pago: solo se enseña el diseño elegido.
    const v = Object.assign({ id: "nueva", tipo: p.tipo, frac: 1 }, p.d);
    new E.Escena($("escena"), { alto: w => w < 560 ? Math.round(w * 1.05) : 520, pintar: (x, w, h, dpr) => E.pintarCerca(x, w, h, dpr, D.opciones(v), v) });
    $("estado").textContent = T.sinPago; $("titulo").textContent = T.sinPagoTitulo;
    $("cajaEnlace").hidden = true; $("avisoPago").hidden = true;
    const va = $("verAltar"); if (va) { va.textContent = T.sinPagoBoton; va.href = "./#encender"; }
    return;
  }
  const id = await D.idDeSesion(s);
  D.marcarComprada(id);
  // La vela entra ya en el altar desde este navegador, aunque la sincronización con Stripe tarde unos minutos.
  if (!(await D.cargar().catch(() => ({ velas: [] }))).velas?.some(x => x.id === id)) D.guardarPendiente(id, p.tipo, p.d);

  // El altar con todas las velas encendidas; las de este navegador, delante y la nueva con su ficha abierta.
  let velas = [];
  const ordenar = l => [...l.filter(v => v.id === id), ...l.filter(v => v.id !== id && D.esMia(v.id)), ...l.filter(v => !D.esMia(v.id))];
  const cap = () => E.capacidad(6, document.documentElement.clientWidth);
  const gr = w => E.gradasPara(Math.min(velas.length, cap()), w, 3, 6);
  const esc = new E.Escena($("escena"), {
    alto: w => E.altoAltar(w, gr(w)),
    pintar: (x, w, h, dpr) => E.pintarAltar(x, w, h, dpr, velas.slice(0, cap()).map(v => ({ o: D.opciones(v), d: v, mia: D.esMia(v.id) })), { T: gr(w), semilla: 4 }),
    ficha: D.ficha, abrir: v => { location.href = "vela.html?id=" + encodeURIComponent(v.id); },
    listo: sc => sc.resaltar(id)
  });
  async function leer() { velas = ordenar((await D.activas()).filter(v => v.tipo !== "eterna" || v.id === id)); esc.rehacer({}); }
  await leer();

  const url = D.enlaceVela(velas.find(v => v.id === id) || { id });
  $("enlace").value = url;
  $("copiar").onclick = async () => { try { await navigator.clipboard.writeText(url); $("copiar").textContent = T.copiado; } catch (e) { $("enlace").select(); } };
  $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(T.wa(url));
  const va = $("verAltar"); if (va) va.href = "./?nueva=" + encodeURIComponent(id) + "#altar";
  // Cada 30 s mira si la vela ya llegó de Stripe; entonces se vuelve a dibujar con su nombre y su mensaje.
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 30000));
    const r = (await D.activas()).find(x => x.id === id && !x.pendiente);
    if (r) { $("estado").textContent = T.ya; await leer(); return; }
  }
})();
