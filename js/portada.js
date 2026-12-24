// Portada: altar principal que crece con las velas, más altares hacia abajo, altar de las velas para siempre,
// buscador por nombre y diseñador de la vela antes de pagar.
(function () {
  const V = window.Velas, E = window.VelarioEscena, D = window.Velario;
  const T = Object.assign({
    formas: { pilar: "Vela de cera", vaso: "En vaso", fina: "Fina con candelero" },
    tams: { p: "Pequeña", m: "Mediana", g: "Grande" },
    adornos: { no: "Sin adorno", lazo: "Lazo", dorado: "Cinta dorada", ramita: "Ramita", nombre: "Nombre grabado" },
    colores: Object.fromEntries(V.PAL.map(p => [p[0], p[1]])),
    color: c => "Color: " + c, ejemplo: "Carmen",
    primera: p => "Tu primera vela de un día cuesta " + p + ".",
    sinResultados: "Ahora mismo no hay ninguna vela encendida con ese nombre.",
    tuyaSigue: "Tu vela sigue encendida", ver: "verla",
    descripcion: d => [T.formas[d.forma], T.colores[d.color].toLowerCase(), T.tams[d.tam].toLowerCase(), T.adornos[d.adorno].toLowerCase()].join(", "),
    sinEnlace: "Todavía no se puede encender. Guarda esta página y vuelve en unos días.", abrimos: "Abrimos muy pronto", disena: "Diseñar mi vela", marca: "Marca la casilla de arriba para continuar."
  }, D.T.portada || {});

  const MAX_GRADAS = 6, GRADAS_MAS = 4;
  let velas = [], escenas = [], anchoMontado = 0;
  // ?nueva=<id>: viene de pagar; se baja al altar y se deja abierta la ficha de su vela.
  let nueva = new URLSearchParams(location.search).get("nueva");
  const bajar = !!nueva;
  const $ = id => document.getElementById(id);
  const items = lista => lista.map(v => ({ o: D.opciones(v), d: v, mia: D.esMia(v.id) }));
  const abrir = v => { location.href = "vela.html?id=" + encodeURIComponent(v.id); };
  const trozos = (lista, n) => { const out = []; for (let i = 0; i < lista.length; i += n) out.push(lista.slice(i, i + n)); return out; };

  function altar(el, lista, cfg) {
    const gr = w => cfg.fijas || E.gradasPara(lista.length, w, cfg.min || 3, cfg.max || MAX_GRADAS);
    return new E.Escena(el, {
      alto: w => E.altoAltar(w, gr(w)) * (cfg.ventana === false ? (w >= 700 ? .7 : .85) : 1),
      pintar: (x, w, h, dpr) => E.pintarAltar(x, w, h, dpr, items(lista), { T: gr(w), ventana: cfg.ventana, semilla: cfg.semilla }),
      ficha: D.ficha, abrir, listo: cfg.listo
    });
  }

  function montar() {
    escenas.forEach(e => e.destruir()); escenas = [];
    const W = document.documentElement.clientWidth; anchoMontado = W;
    const normales = velas.filter(v => v.tipo !== "eterna"), eternas = velas.filter(v => v.tipo === "eterna");
    // Las velas propias de este navegador van primero, para que siempre se vean en el altar principal.
    const orden = [...normales.filter(v => D.esMia(v.id)), ...normales.filter(v => !D.esMia(v.id))];
    const cap = E.capacidad(MAX_GRADAS, W), capMas = E.capacidad(GRADAS_MAS, W);
    escenas.push(altar($("altar"), orden.slice(0, cap), { semilla: 4, listo: sc => { if (nueva && sc.resaltar(nueva)) nueva = null; } }));
    const mas = $("mas"); mas.replaceChildren();
    trozos(orden.slice(cap), capMas).forEach((lista, i) => {
      const el = document.createElement("div"); el.className = "escena altar-mas"; mas.append(el);
      escenas.push(altar(el, lista, { fijas: GRADAS_MAS, ventana: false, semilla: 20 + i }));
    });
    $("mas-titulo").hidden = orden.length <= cap;
    const se = $("eternas-sec"); se.hidden = !eternas.length;
    const ce = $("eternas"); ce.replaceChildren();
    trozos(eternas, capMas).forEach((lista, i) => {
      const el = document.createElement("div"); el.className = "escena altar-mas"; ce.append(el);
      escenas.push(altar(el, lista, { min: 2, max: GRADAS_MAS, ventana: false, semilla: 60 + i }));
    });
    $("contador").textContent = D.T.contador(velas.length);
    const mias = velas.filter(v => D.esMia(v.id)), cm = $("mias"); cm.replaceChildren();
    mias.slice(0, 3).forEach(v => {
      const p = document.createElement("p"), a = document.createElement("a");
      a.href = "vela.html?id=" + encodeURIComponent(v.id); a.textContent = T.ver;
      p.append(T.tuyaSigue + (v.para ? " (" + v.para + ")" : "") + ": ", a); cm.append(p);
    });
    buscar();
  }

  function buscar() {
    const q = D.normal($("buscar").value), ul = $("resultados"); ul.replaceChildren();
    if (q.length < 2) return;
    const r = velas.filter(v => v.para && D.normal(v.para).includes(q)).slice(0, 20);
    if (!r.length) { const li = document.createElement("li"); li.className = "nada"; li.textContent = T.sinResultados; ul.append(li); return; }
    r.forEach(v => {
      const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("small");
      a.href = "vela.html?id=" + encodeURIComponent(v.id); a.textContent = D.titulo(v); s.textContent = D.tiempo(v);
      a.append(s); li.append(a); ul.append(li);
    });
  }

  async function actualizar() {
    const nuevas = await D.activas();
    velas = nuevas; montar();
  }

  // ---------- diseñador ----------
  const est = { forma: "pilar", color: "burdeos", tam: "g", adorno: "nombre", tipo: "dia" };
  let probador = null;
  const boton = (k, v, t) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.dataset.v = v; b.textContent = t; b.setAttribute("aria-pressed", est[k] === v); return b; };
  function controles() {
    $("optForma").replaceChildren(...D.FORMAS.map(v => boton("forma", v, T.formas[v])));
    $("optColor").replaceChildren(...V.PAL.map(([v, , h]) => {
      const b = boton("color", v, ""); b.style.background = h; b.setAttribute("aria-label", T.colores[v]); b.title = T.colores[v]; return b;
    }));
    $("nombreColor").textContent = T.color(T.colores[est.color]);
    $("optTam").replaceChildren(...D.TAMS.map(v => boton("tam", v, T.tams[v])));
    $("optAdorno").replaceChildren(...D.ADORNOS.map(v => boton("adorno", v, T.adornos[v])));
    $("cajaPrueba").hidden = est.adorno !== "nombre";
    document.querySelectorAll("#duraciones [data-v]").forEach(b => b.setAttribute("aria-pressed", est.tipo === b.dataset.v));
    // La vela de un año solo se ofrece cuando ya existe su enlace de pago.
    const ba = document.querySelector('#duraciones [data-v="anual"]'); if (ba) ba.hidden = !window.VELARIO[D.T.enlaces]?.anual;
    const pd = $("precio-dia"); if (pd) pd.textContent = D.TIPOS.dia.precio;
    const np = $("notaPrimera"); np.hidden = !D.conPrimera("dia"); np.textContent = T.primera(window.VELARIO_PRIMERA.precio);
    const pagar = $("pagar"), nota = $("notaPago");
    const url = est.tipo === "eterna" ? D.urlConsulta(T.descripcion(est) + " (" + D.referencia(est) + ")") : D.urlPago(est.tipo, est);
    pagar.textContent = est.tipo === "eterna" ? D.T.consultar : D.T.encender(D.precio(est.tipo));
    // Aún sin pagos: no se pide aceptar condiciones ni se promete un precio de primera vela.
    const pronto = !D.abierto();
    $("acepto").closest("label").hidden = pronto;
    if (pronto && !url) pagar.textContent = T.abrimos;
    if (url) { pagar.href = url; pagar.removeAttribute("aria-disabled"); nota.hidden = true; }
    else { pagar.removeAttribute("href"); pagar.setAttribute("aria-disabled", "true"); nota.hidden = false; nota.textContent = T.sinEnlace; }
  }
  function opcionesPrueba() {
    return D.opciones({ ...est, para: $("prueba").value.trim() || T.ejemplo, tipo: est.tipo, frac: 1, id: "disena" });
  }
  function disenador() {
    probador = new E.Escena($("probador"), {
      // En el móvil la escena es más baja: se queda fija arriba mientras se elige el diseño.
      alto: w => innerWidth <= 820 ? Math.min(300, Math.round(w * .66)) : Math.min(560, Math.round(w * .82)),
      pintar: (x, w, h, dpr) => E.pintarCerca(x, w, h, dpr, opcionesPrueba(), null)
    });
    document.querySelector(".controles").addEventListener("click", ev => {
      const b = ev.target.closest("button[data-k]"); if (!b) return;
      est[b.dataset.k] = b.dataset.v; controles(); probador.rehacer({});
      const n = document.querySelector('.controles button[data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]'); if (n) n.focus();
    });
    let t = null;
    $("prueba").addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => probador.rehacer({}), 120); });
    $("pagar").addEventListener("click", ev => {
      if ($("pagar").getAttribute("aria-disabled")) { ev.preventDefault(); return; }
      // Consentimiento expreso antes de pagar (desistimiento, art. 103 m TRLGDCU). No hace falta para consultar el precio.
      if (est.tipo !== "eterna" && !$("acepto").checked) {
        ev.preventDefault(); const l = $("acepto").closest("label"); l.classList.add("falta"); $("acepto").focus();
        const n = $("notaPago"); n.hidden = false; n.textContent = T.marca; return;
      }
      if (est.tipo !== "eterna") D.recordarPedido(est.tipo, Object.assign({}, est, est.adorno === "nombre" ? { para: $("prueba").value } : {}));
    });
    // Los enlaces "Encender" de las tarjetas eligen la duración y bajan al diseñador.
    $("acepto").addEventListener("change", () => { $("acepto").closest("label").classList.remove("falta"); controles(); });
    document.querySelectorAll("[data-elige]").forEach(a => a.addEventListener("click", () => { est.tipo = a.dataset.elige; controles(); }));
    controles();
  }

  function iniciar() {
    disenador();
    if (!D.abierto()) { $("pronto").hidden = false; document.querySelector(".acc .boton").textContent = T.disena; }
    $("buscar").addEventListener("input", buscar);
    actualizar().then(() => { if (bajar) $("altar").scrollIntoView({ block: "center" }); });
    // Cada 5 minutos se vuelven a leer las velas: entran las nuevas y las demás bajan un poco.
    setInterval(actualizar, 300000);
    let t = null;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(document.documentElement.clientWidth - anchoMontado) > 90) montar(); }, 250); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  window.VelarioPortada = { montar, actualizar, est };
})();
