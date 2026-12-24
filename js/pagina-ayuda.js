// Páginas de ayuda: la vela de cabecera (su diseño va en los data- de #escena) y los botones para copiar o enviar cada mensaje.
(function () {
  const E = window.VelarioEscena, D = window.Velario;
  const T = (window.VELARIO_TXT || {}).ayuda || { copiar: "Copiar", copiado: "Copiado", noCopiado: "No se ha podido copiar", enviar: "Enviar por WhatsApp" };
  D.codigoAliado(); // si se llega con ?a=codigo, se recuerda para cuando encienda su vela
  const el = document.getElementById("escena");
  if (el) {
    const d = el.dataset;
    const o = D.opciones({ id: "ayuda", tipo: "memorial", forma: d.forma, color: d.color, tam: "g", adorno: d.adorno, para: d.para || "", frac: .92 });
    new E.Escena(el, { alto: w => Math.min(400, Math.round(w * .74)), pintar: (x, w, h, dpr) => E.pintarCerca(x, w, h, dpr, o, null) });
  }

  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch (e) {}
    const t = document.createElement("textarea"); t.value = texto; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    t.remove(); return ok;
  }
  document.querySelectorAll(".frases li").forEach(li => {
    const texto = li.querySelector("p").textContent, caja = document.createElement("div");
    const b = document.createElement("button"); b.type = "button"; b.textContent = T.copiar; b.setAttribute("aria-live", "polite");
    b.addEventListener("click", async () => { b.textContent = (await copiar(texto)) ? T.copiado : T.noCopiado; setTimeout(() => { b.textContent = T.copiar; }, 2000); });
    const a = document.createElement("a"); a.href = "https://wa.me/?text=" + encodeURIComponent(texto); a.target = "_blank"; a.rel = "noopener"; a.textContent = T.enviar;
    // En inglés, el móvil abre su propio menú de compartir: allí se usan más los SMS que WhatsApp.
    if (T.compartir && navigator.share) {
      a.textContent = T.compartir;
      a.addEventListener("click", e => { e.preventDefault(); navigator.share({ text: texto }).catch(() => {}); });
    }
    caja.append(b, a); li.append(caja);
  });
})();
