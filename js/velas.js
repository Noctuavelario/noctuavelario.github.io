// Datos de las velas: carga data/velas.json (lo actualiza la GitHub Action), diseño de cada vela,
// tiempo que le queda, enlaces de pago con el diseño elegido y recuerdo de las velas propias en este navegador.
(function () {
  const TIPOS = window.VELARIO_TIPOS;
  // Textos de la interfaz. La versión en inglés (en/js/textos-en.js) define window.VELARIO_TXT antes de cargar este archivo.
  const T = Object.assign({
    base: "", locale: "es-ES", enlaces: "enlaces",
    consumida: "consumida", dias: n => "quedan " + n + " días", horas: n => "quedan " + n + " h",
    minutos: n => "quedan " + n + " min", siempre: "Para siempre",
    por: n => "Por " + n, recuerdo: n => /^el\s/i.test(n) ? "En recuerdo del " + n.slice(3) : "En recuerdo de " + n, sinNombre: "Una vela encendida", tuya: "Tu vela",
    contador: n => n === 0 ? "Ahora mismo no hay velas encendidas. La tuya puede ser la primera." :
      (n === 1 ? "1 vela encendida ahora mismo." : n + " velas encendidas ahora mismo.") + " Toca una para ver por quién arde.",
    pronto: "Muy pronto", llegando: "Su nombre y su mensaje aparecerán en cuanto se confirme el pago.", comillas: m => "«" + m + "»", tocaOtraVez: "Toca otra vez para abrir su página",
    encender: p => "Encender por " + p, consultar: "Consultar precio",
    asuntoEterna: "Quiero una vela para siempre",
    cuerpoEterna: d => "Hola. Me gustaría encender una vela para siempre.\n\nDiseño elegido: " + d + "\n\n¿Cuál sería el precio?\n"
  }, window.VELARIO_TXT || {});

  // Opciones de diseño permitidas (las mismas que acepta scripts/sincronizar.mjs).
  const FORMAS = ["pilar", "vaso", "fina"], TAMS = ["p", "m", "g"], ADORNOS = ["no", "lazo", "dorado", "ramita", "nombre"];
  const COLORES = (window.Velas ? window.Velas.PAL.map(p => p[0]) :
    ["marfil", "blanco", "rojo", "burdeos", "rosa", "lavanda", "azul", "celeste", "salvia", "miel", "negro"]);
  // Diseño por defecto de cada tipo, para velas sin diseño guardado.
  const DEF = {
    dia: { forma: "pilar", color: "marfil", tam: "m", adorno: "no" },
    semana: { forma: "vaso", color: "miel", tam: "m", adorno: "lazo" },
    memorial: { forma: "pilar", color: "burdeos", tam: "g", adorno: "nombre" },
    anual: { forma: "pilar", color: "marfil", tam: "g", adorno: "dorado" },
    eterna: { forma: "fina", color: "blanco", tam: "g", adorno: "dorado" }
  };

  function limpiarDiseno(d, tipo) {
    const b = DEF[tipo] || DEF.dia; d = d || {};
    return {
      forma: FORMAS.includes(d.forma) ? d.forma : b.forma, color: COLORES.includes(d.color) ? d.color : b.color,
      tam: TAMS.includes(d.tam) ? d.tam : b.tam, adorno: ADORNOS.includes(d.adorno) ? d.adorno : b.adorno
    };
  }
  function semilla(id) { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 100000; return h + 3; }

  // Parte de la vela que queda (1 = entera). La vela empieza entera y baja con el tiempo real.
  function queda(v, ahora) {
    if (v.tipo === "eterna") return 1;
    return Math.max(0, Math.min(1, (v.fin - (ahora || Date.now())) / (v.fin - v.inicio)));
  }

  // Opciones para Velas.dibujar a partir de una vela de velas.json (o del diseñador).
  function opciones(v, ahora) {
    const d = limpiarDiseno(v, v.tipo);
    return {
      forma: d.forma, color: window.Velas.COL[d.color], tam: d.tam, adorno: d.adorno === "no" ? "" : d.adorno,
      nombre: d.adorno === "nombre" ? (v.para || "") : "", frac: v.frac != null ? v.frac : Math.max(.08, queda(v, ahora)),
      seed: semilla(v.id || "x")
    };
  }

  function restante(ms) {
    if (ms <= 0) return T.consumida;
    const h = Math.floor(ms / 3600000);
    if (h >= 48) return T.dias(Math.floor(h / 24));
    if (h >= 1) return T.horas(h);
    return T.minutos(Math.max(1, Math.floor(ms / 60000)));
  }
  function titulo(v) {
    if (!v.para) return T.sinNombre;
    return v.tipo === "eterna" ? T.recuerdo(v.para) : T.por(v.para);
  }
  function tiempo(v, ahora) {
    const n = TIPOS[v.tipo] ? TIPOS[v.tipo].nombre : "";
    return v.tipo === "eterna" ? T.siempre : n + " · " + restante(v.fin - (ahora || Date.now()));
  }
  // Ficha que aparece al tocar una vela del altar.
  function ficha(v) {
    const f = document.createDocumentFragment(), add = (tag, txt) => { const e = document.createElement(tag); e.textContent = txt; f.append(e); };
    if (esMia(v.id)) add("em", T.tuya);
    add("b", titulo(v));
    if (v.mensaje) add("i", T.comillas(v.mensaje));
    add("small", tiempo(v));
    if (v.pendiente) add("small", T.llegando);
    add("small", T.tocaOtraVez);
    return f;
  }

  async function cargar() {
    const r = await fetch(T.base + "data/velas.json?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("sin datos");
    return r.json();
  }
  // Vela recién pagada en este navegador: se ve al momento (en el altar y en su página) hasta que llega la sincronización.
  function pendiente(lista) {
    const p = leer("velario_pendiente", null);
    if (!p || !p.id || Date.now() - p.inicio > 24 * 3600000 || (lista || []).some(v => v.id === p.id)) return null;
    return Object.assign({}, p, { pendiente: true });
  }
  function guardarPendiente(id, tipo, d) {
    const H = (TIPOS[tipo] || TIPOS.dia).horas, ini = Date.now();
    const n = d && typeof d.para === "string" ? d.para.trim().slice(0, 40) : "";
    guardar("velario_pendiente", Object.assign({ id, tipo, inicio: ini, fin: ini + H * 3600000 }, limpiarDiseno(d, tipo), n ? { para: n } : {}));
  }
  async function todas() {
    let d = { velas: [] };
    try { d = await cargar(); } catch (e) {}
    const lista = d.velas || [], p = pendiente(lista);
    return p ? [p, ...lista] : lista;
  }
  async function activas() {
    const ahora = Date.now();
    return (await todas()).filter(v => v.fin > ahora).sort((a, b) => b.inicio - a.inicio);
  }

  // Enlace de una vela. Lleva su tipo, su hora y su diseño (nunca el nombre ni el mensaje) para que quien lo recibe
  // recién pagada la vea arder aunque Stripe aún no se haya sincronizado.
  function enlaceVela(v) {
    const d = limpiarDiseno(v, v.tipo);
    const u = new URL("vela.html", location.href);
    u.searchParams.set("id", v.id);
    if (v.pendiente) u.searchParams.set("v", [v.tipo, Math.floor(v.inicio / 60000).toString(36), d.forma, d.color, d.tam, d.adorno].join("."));
    return u.href;
  }
  function deEnlace(id, codigo) {
    const [tipo, min, forma, color, tam, adorno] = String(codigo || "").split(".");
    const inicio = parseInt(min, 36) * 60000, pasado = Date.now() - inicio;
    if (!/^[0-9a-f]{12}$/.test(id || "") || !["dia", "semana", "memorial", "anual"].includes(tipo) || !(pasado > -600000 && pasado < 6 * 3600000)) return null;
    return Object.assign({ id, tipo, inicio, fin: inicio + TIPOS[tipo].horas * 3600000, pendiente: true }, limpiarDiseno({ forma, color, tam, adorno }, tipo));
  }

  // id público de una vela = primeros 12 caracteres hex del SHA-256 del id de la sesión de Stripe
  async function idDeSesion(s) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
  }

  // ---------- memoria de este navegador ----------
  const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (e) { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const mias = () => leer("velario_mias", []);
  const esMia = id => mias().includes(id);
  function marcarComprada(id) { guardar("velario_comprado", 1); if (id && !esMia(id)) guardar("velario_mias", [id, ...mias()].slice(0, 30)); }
  const yaCompro = () => !!leer("velario_comprado", 0);

  // Aliados: la web admite ?a=codigo (letras, números, - y _). El código se guarda 30 días en este navegador.
  function codigoAliado() {
    const CLAVE = "velario_aliado", DIAS30 = 30 * 86400000;
    try {
      const nuevo = new URLSearchParams(location.search).get("a");
      if (nuevo && /^[A-Za-z0-9_-]{2,40}$/.test(nuevo)) { guardar(CLAVE, { c: nuevo.toLowerCase(), t: Date.now() }); return nuevo.toLowerCase(); }
      const g = leer(CLAVE, null);
      if (g && Date.now() - g.t < DIAS30) return g.c;
    } catch (e) {}
    return "";
  }

  // Referencia que viaja a Stripe (client_reference_id): diseño + aliado, p. ej. f-pilar_c-burdeos_t-g_d-nombre_a-floristeria-luz
  function referencia(d) {
    d = limpiarDiseno(d, "dia");
    const a = codigoAliado();
    return "f-" + d.forma + "_c-" + d.color + "_t-" + d.tam + "_d-" + d.adorno + (a ? "_a-" + a : "");
  }
  // Los enlaces de prueba de Stripe (test_) no cobran: quien visite la web no debe llegar a ellos.
  // Para hacer un pago de prueba se entra con ?prueba=1 (vale para esa pestaña).
  const probando = (() => {
    try {
      if (new URLSearchParams(location.search).get("prueba") === "1") sessionStorage.setItem("velario_prueba", "1");
      return sessionStorage.getItem("velario_prueba") === "1";
    } catch (e) { return false; }
  })();
  const usable = url => !!url && (probando || !url.includes("/test_"));
  const enlaces = () => Object.fromEntries(Object.entries(window.VELARIO[T.enlaces] || window.VELARIO.enlaces || {}).filter(([, url]) => usable(url)));
  // Mientras no haya ningún enlace de pago real, la web avisa de que abre muy pronto.
  const abierto = () => Object.keys(enlaces()).length > 0;
  // ¿Se aplica el precio de primera vela? Solo para la vela de un día, si hay enlace y este navegador no ha comprado.
  const conPrimera = tipo => tipo === "dia" && !!enlaces().primera && !yaCompro();
  function precio(tipo) { return conPrimera(tipo) ? window.VELARIO_PRIMERA.precio : (TIPOS[tipo] || {}).precio; }
  function urlPago(tipo, d) {
    const url = conPrimera(tipo) ? enlaces().primera : enlaces()[tipo];
    if (!url) return "";
    return url + (url.includes("?") ? "&" : "?") + "client_reference_id=" + encodeURIComponent(referencia(d));
  }
  function urlConsulta(textoDiseno) {
    const c = window.VELARIO.contacto;
    if (!c) return "";
    return "mailto:" + c + "?subject=" + encodeURIComponent(T.asuntoEterna) + "&body=" + encodeURIComponent(T.cuerpoEterna(textoDiseno));
  }
  // Antes de ir a pagar se guarda el diseño, para enseñarlo en la página de gracias.
  // El nombre que se probó en el diseñador se guarda solo en este navegador, para que la vela recién pagada lo lleve ya.
  const nombreProbado = d => (d && typeof d.para === "string" ? d.para.trim().slice(0, 40) : "");
  function recordarPedido(tipo, d) { const n = nombreProbado(d); guardar("velario_pedido", { tipo, d: Object.assign(limpiarDiseno(d, tipo), n ? { para: n } : {}), t: Date.now() }); }
  const pedido = () => { const p = leer("velario_pedido", null); return p && Date.now() - p.t < 86400000 ? p : null; };

  const normal = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  window.Velario = {
    T, TIPOS, FORMAS, TAMS, ADORNOS, COLORES, DEF, limpiarDiseno, opciones, queda, restante, titulo, tiempo, ficha,
    cargar, activas, todas, guardarPendiente, enlaceVela, deEnlace, idDeSesion, mias, esMia, marcarComprada, yaCompro, codigoAliado, referencia, precio, conPrimera,
    abierto, urlPago, urlConsulta, recordarPedido, pedido, normal
  };
})();
