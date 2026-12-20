// Imagen vertical (1080×1920) para compartir una vela en historias de Instagram o WhatsApp:
// la misma vela de la web, con su diseño, ante el cielo estrellado, y el nombre y el mensaje encima.
(function () {
  const T = Object.assign({
    comillas: m => "«" + m + "»", texto: "He encendido una vela: ", descargada: "Imagen descargada", porTi: "He encendido una vela por ti"
  }, (window.VELARIO_TXT || {}).compartir || {});
  function partir(ctx, texto, ancho) {
    const palabras = texto.split(" "), lineas = []; let l = "";
    for (const p of palabras) { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > ancho && l) { lineas.push(l); l = p; } else l = t; }
    if (l) lineas.push(l);
    return lineas;
  }
  function dibujar(v) {
    const W = 1080, H = 1920, V = window.Velas, D = window.Velario;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const anclas = window.VelarioEscena.pintarCerca(x, W, H, 1, D.opciones(Object.assign({}, v, { frac: v.tipo === "eterna" ? 1 : undefined })), v, 6);
    anclas.forEach((a, i) => { const f = V.estadoLlama(i + 3); V.luz(x, a, f, 150 * a.k); V.pintarLlama(x, a, f); });
    const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, "rgba(3,5,14,.85)"); g.addColorStop(1, "rgba(3,5,14,0)"); x.fillStyle = g; x.fillRect(0, 0, W, 760);
    x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 24;
    x.fillStyle = "#f3e9dc"; x.font = '500 84px "Cormorant Garamond", Georgia, serif';
    let y = 230;
    for (const l of partir(x, v.para ? D.titulo(v) : T.porTi, 900)) { x.fillText(l, W / 2, y); y += 96; }
    if (v.mensaje) {
      x.fillStyle = "#e6d8c4"; x.font = 'italic 500 50px "Cormorant Garamond", Georgia, serif'; y += 16;
      for (const l of partir(x, T.comillas(v.mensaje), 860)) { x.fillText(l, W / 2, y); y += 62; }
    }
    x.fillStyle = "#ffd894"; x.font = '500 58px "Cormorant Garamond", Georgia, serif'; x.fillText(window.VELARIO.marca || "Velario", W / 2, 1760);
    x.fillStyle = "#bcae9c"; x.font = '32px Lato, system-ui, sans-serif'; x.fillText(location.host + location.pathname.replace(/[^/]*$/, ""), W / 2, 1815);
    return c;
  }
  async function compartir(v, boton) {
    const c = dibujar(v);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const f = new File([blob], "vela.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], text: T.texto + location.href }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "vela.png"; a.click();
    if (boton) boton.textContent = T.descargada;
  }
  window.VelarioCompartir = { dibujar, compartir };
})();
