// Página de una vela: primer plano de la vela con su diseño, su nombre, su mensaje y cómo compartirla.
(async function () {
  const D = window.Velario, E = window.VelarioEscena;
  const T = Object.assign({
    noAparece: "Esta vela todavía no aparece",
    noAparece2: "Si se acaba de encender, puede tardar un rato en salir. Si ya pasó su tiempo, se ha consumido.",
    encendida: f => "encendida el " + f, copiado: "Copiado", heEncendido: "He encendido una vela. ",
    recuerdoFecha: f => "Vela encendida el " + f, enRecuerdo: "En recuerdo", pieAnual: "Noctua Velario · una vela encendida durante un año"
  }, D.T.vela || {});
  const $ = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get("id") || location.hash.slice(1);
  let v = (await D.todas()).find(x => x.id === id) || D.deEnlace(id, new URLSearchParams(location.search).get("v"));
  // Página de ejemplo para enseñar a aliados y familias (vela.html?id=ejemplo). No sale en el altar.
  if (!v && id === "ejemplo") {
    const ini = Date.now() - 3 * 86400000;
    v = Object.assign({ id: "ejemplo", tipo: "memorial", inicio: ini, fin: ini + 720 * 3600000, forma: "pilar", color: "burdeos", tam: "g", adorno: "nombre" }, D.T.ejemplo || { para: "Carmen", mensaje: "Gracias por cada domingo en tu cocina. Te queremos, abuela." });
    $("ejemplo").hidden = false;
  }
  if (!v) { $("titulo").textContent = T.noAparece; $("tiempo").textContent = T.noAparece2; return; }
  // Si ya se consumió, se ve el cabo de la vela, apagado.
  const opc = () => { const o = D.opciones(v); if (v.fin <= Date.now()) { o.apagada = true; o.frac = .08; } return o; };
  const esc = new E.Escena($("escena"), {
    alto: w => w < 560 ? Math.round(w * 1.1) : 560,
    pintar: (x, w, h, dpr) => E.pintarCerca(x, w, h, dpr, opc(), v)
  });
  // La vela baja con el tiempo: se vuelve a dibujar cada 10 minutos.
  setInterval(() => esc.rehacer({}), 600000);
  const fecha = o => new Date(v.inicio).toLocaleDateString(D.T.locale, o);
  $("titulo").textContent = D.titulo(v);
  document.title = D.titulo(v) + " · " + window.VELARIO.marca;
  if (v.mensaje) $("mensaje").textContent = D.T.comillas(v.mensaje);
  if (v.pendiente) {
    $("mensaje").textContent = D.T.llegando;
    // En cuanto llega de Stripe, la página se recarga con el nombre y el mensaje.
    const mirar = setInterval(async () => { if ((await D.todas()).some(x => x.id === id && !x.pendiente)) { clearInterval(mirar); location.reload(); } }, 30000);
  }
  $("mia").hidden = !D.esMia(v.id);
  const pinta = () => { $("tiempo").textContent = (D.TIPOS[v.tipo] ? D.TIPOS[v.tipo].nombre + " · " : "") + T.encendida(fecha({ day: "numeric", month: "long", year: v.tipo === "eterna" || v.tipo === "anual" ? "numeric" : undefined })) + (v.tipo === "eterna" ? "" : " · " + D.restante(v.fin - Date.now())); };
  pinta(); setInterval(pinta, 60000);
  const enlace = () => v.id === "ejemplo" ? location.href : D.enlaceVela(v);
  $("acciones").hidden = false;
  $("historia").onclick = e => VelarioCompartir.compartir(v, e.target);
  $("wa").href = "https://wa.me/?text=" + encodeURIComponent((v.para ? D.titulo(v) + ". " : T.heEncendido) + enlace());
  $("copiar").onclick = async e => { try { await navigator.clipboard.writeText(enlace()); e.target.textContent = T.copiado; } catch (err) {} };
  // La vela de un año y la vela para siempre tienen un recuerdo para imprimir.
  if (v.tipo === "eterna" || v.tipo === "anual") {
    if (v.tipo === "anual") document.querySelector("#recuerdo .pie").textContent = T.pieAnual;
    const b = $("imprimir"); b.hidden = false;
    b.onclick = () => { const c = $("escena").querySelector("canvas"); try { $("r-img").src = c.toDataURL("image/jpeg", .9); } catch (e) {} setTimeout(() => window.print(), 100); };
    $("r-titulo").textContent = v.para ? D.titulo(v) : T.enRecuerdo;
    $("r-msg").textContent = v.mensaje ? D.T.comillas(v.mensaje) : "";
    $("r-fecha").textContent = T.recuerdoFecha(fecha({ day: "numeric", month: "long", year: "numeric" }));
  }
})();
