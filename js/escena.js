// Escenas en canvas: el altar de cristal ante el ventanal estrellado (crece con las velas) y el primer plano de una vela.
// Cada escena se dibuja una vez en un lienzo fijo y en cada fotograma solo se pintan llamas y luces.
// Solo se animan las escenas visibles y se libera la memoria de las que quedan lejos.
(function (G) {
  const V = G.Velas, PI = Math.PI, TAU = PI * 2;

  function grano(x, X, Y, W, H, a) { x.save(); x.globalAlpha = a; x.globalCompositeOperation = "overlay"; x.fillStyle = x.createPattern(V.textura(), "repeat"); x.fillRect(X, Y, W, H); x.restore(); }
  function vineta(x, W, H, a) {
    const g = x.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .25, W / 2, H * .55, Math.max(W, H) * .78);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0," + a + ")"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  // Funde los bordes de la escena con el negro de la web (más fiable que una máscara CSS).
  function fundir(x, W, H, ar, ab, lado) {
    const F = "5,4,4", g1 = (x0, y0, x1, y1, L) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "rgba(" + F + ",1)"); g.addColorStop(.45, "rgba(" + F + ",.55)"); g.addColorStop(1, "rgba(" + F + ",0)"); return g; };
    x.fillStyle = g1(0, 0, 0, H * ar); x.fillRect(0, 0, W, H * ar);
    x.fillStyle = g1(0, H, 0, H * (1 - ab)); x.fillRect(0, H * (1 - ab), W, H * ab);
    x.fillStyle = g1(0, 0, W * lado, 0); x.fillRect(0, 0, W * lado, H);
    x.fillStyle = g1(W, 0, W * (1 - lado), 0); x.fillRect(W * (1 - lado), 0, W * lado, H);
  }
  const escala = W => W >= 700 ? Math.min(1.3, W / 880) : Math.max(.72, W / 500);

  function cielo(x, X, Y, w, h, s, seed) {
    let g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, "#030b26"); g.addColorStop(.45, "#0a1f52"); g.addColorStop(.8, "#16397a"); g.addColorStop(1, "#24508e");
    x.fillStyle = g; x.fillRect(X, Y, w, h);
    x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
    const R = V.azar(seed || 12), banda = t => Y + h * (.78 - .72 * t);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      const t = R(), bx = X + w * t, by = banda(t) + (R() - .5) * h * .14, br = (50 + R() * 110) * s, col = R() < .2 ? "120,130,220" : (R() < .8 ? "80,140,230" : "200,190,230");
      const gg = x.createRadialGradient(bx, by, 0, bx, by, br); gg.addColorStop(0, "rgba(" + col + "," + (.035 + R() * .05).toFixed(3) + ")"); gg.addColorStop(1, "rgba(" + col + ",0)");
      x.fillStyle = gg; x.fillRect(bx - br, by - br, 2 * br, 2 * br);
    }
    const densidad = Math.min(2.2, w * h / 600000);
    for (let i = 0; i < 1600 * densidad; i++) { const t = R(), bx = X + w * t, by = banda(t) + (R() + R() + R() - 1.5) * h * .11; x.fillStyle = "rgba(255,250,240," + (.12 + R() * .5).toFixed(2) + ")"; x.fillRect(bx, by, .9, .9); }
    x.globalCompositeOperation = "source-over";
    for (let i = 0; i < 26; i++) { const t = R(), bx = X + w * t, by = banda(t) + (R() - .5) * h * .05, br = (8 + R() * 22) * s; const gg = x.createRadialGradient(bx, by, 0, bx, by, br); gg.addColorStop(0, "rgba(3,5,16,.12)"); gg.addColorStop(1, "rgba(3,5,16,0)"); x.fillStyle = gg; x.fillRect(bx - br, by - br, 2 * br, 2 * br); }
    for (let i = 0; i < 700 * densidad; i++) { const r = R() < .05 ? 1.5 : R() * .9 + .35; x.fillStyle = "rgba(255,255,255," + (.25 + R() * .7).toFixed(2) + ")"; x.beginPath(); x.arc(X + R() * w, Y + R() * h * .85, r, 0, TAU); x.fill(); }
    // Estrellas que titilan: no se pintan en el lienzo fijo, se dibujan en cada fotograma.
    const est = [];
    for (let i = 0; i < Math.round(70 * Math.min(1.6, densidad + .4)); i++) est.push({ x: X + R() * w, y: Y + R() * h * .8, r: (.7 + R() * .9) * Math.max(.8, s), v: .6 + R() * 2.2, f: R() * TAU, a: .35 + R() * .5 });
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 10; i++) {
      const bx = X + R() * w, by = Y + R() * h * .7, br = (3 + R() * 4) * s, c = R() < .3 ? "255,220,180" : "200,220,255";
      const gg = x.createRadialGradient(bx, by, 0, bx, by, br); gg.addColorStop(0, "rgba(" + c + ",.9)"); gg.addColorStop(.15, "rgba(" + c + ",.35)"); gg.addColorStop(1, "rgba(" + c + ",0)");
      x.fillStyle = gg; x.fillRect(bx - br, by - br, 2 * br, 2 * br);
      x.fillStyle = "rgba(" + c + ",.35)"; x.fillRect(bx - br * 1.3, by - .4, br * 2.6, .8); x.fillRect(bx - .4, by - br * 1.3, .8, br * 2.6);
    }
    g = x.createLinearGradient(0, Y + h * .7, 0, Y + h); g.addColorStop(0, "rgba(80,130,200,0)"); g.addColorStop(1, "rgba(110,160,220,.2)"); x.fillStyle = g; x.fillRect(X, Y + h * .7, w, h * .3);
    x.globalCompositeOperation = "source-over";
    x.fillStyle = "#04050c"; x.beginPath(); x.moveTo(X, Y + h);
    for (let i = 0; i <= 24; i++) x.lineTo(X + w * i / 24, Y + h * (.95 - .025 * Math.sin(i * .5 + 1) - .015 * Math.sin(i * 1.7) - R() * .01));
    x.lineTo(X + w, Y + h); x.fill();
    for (let i = 0; i < 18; i++) { x.fillStyle = "rgba(255,200,120," + (.4 + R() * .5).toFixed(2) + ")"; x.fillRect(X + R() * w, Y + h * (.965 + R() * .03), 1.4, 1.4); }
    x.restore();
    return { X, Y, w, h: h * .9, s, est, fugaz: null, espera: 2 + R() * 5 };
  }
  // Movimiento del cielo: estrellas que brillan levemente y, de vez en cuando, una estrella fugaz.
  function animarCielo(c, ci, t, dt, anclas) {
    // Recorte: el cielo menos el hueco de cada vela, para que nada pase por delante de ellas.
    c.save(); c.beginPath(); c.rect(ci.X, ci.Y, ci.w, ci.h);
    (anclas || []).forEach(a => c.rect(a.x - a.W / 2 - 8 * a.k, a.fy - 40 * a.k, a.W + 16 * a.k, a.y - a.fy + 46 * a.k));
    c.clip("evenodd"); c.globalCompositeOperation = "lighter";
    for (const e of ci.est) {
      const al = e.a * (.55 + .45 * Math.sin(t * e.v + e.f));
      c.fillStyle = "rgba(235,242,255," + al.toFixed(3) + ")"; c.beginPath(); c.arc(e.x, e.y, e.r * .6, 0, TAU); c.fill();
      if (e.r > 1.3) { c.fillStyle = "rgba(200,220,255," + (al * .18).toFixed(3) + ")"; c.beginPath(); c.arc(e.x, e.y, e.r * 2.6, 0, TAU); c.fill(); }
    }
    if (dt) {
      if (!ci.fugaz) { ci.espera -= dt; if (ci.espera <= 0) { const dir = Math.random() < .5 ? -1 : 1; ci.fugaz = { x: ci.X + ci.w * (.2 + Math.random() * .6), y: ci.Y + ci.h * (.04 + Math.random() * .22), dx: dir * (.75 + Math.random() * .2), dy: .45 + Math.random() * .2, v: (380 + Math.random() * 260) * ci.s, t: 0, d: .7 + Math.random() * .5 }; } }
      else {
        const f = ci.fugaz; f.t += dt;
        const p = f.t / f.d, L = 90 * ci.s, hx = f.x + f.dx * f.v * f.t, hy = f.y + f.dy * f.v * f.t, al = Math.sin(Math.min(1, p) * Math.PI);
        const g = c.createLinearGradient(hx, hy, hx - f.dx * L, hy - f.dy * L); g.addColorStop(0, "rgba(255,255,255," + (.9 * al).toFixed(3) + ")"); g.addColorStop(1, "rgba(180,210,255,0)");
        c.strokeStyle = g; c.lineWidth = 1.4 * ci.s; c.lineCap = "round"; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - f.dx * L, hy - f.dy * L); c.stroke();
        if (p >= 1) { ci.fugaz = null; ci.espera = 6 + Math.random() * 12; }
      }
    }
    c.restore();
  }
  function vidrio(x, X, Y, w, h, s, fuerte) {
    x.fillStyle = "rgba(185,220,255," + (fuerte ? .1 : .07) + ")"; x.fillRect(X, Y, w, h);
    const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, "rgba(255,255,255,.08)"); g.addColorStop(.1, "rgba(255,255,255,0)"); g.addColorStop(.9, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.08)");
    x.fillStyle = g; x.fillRect(X, Y, w, h);
    x.fillStyle = "rgba(235,248,255,.6)"; x.fillRect(X, Y, w, 1.2 * s);
    x.fillStyle = "rgba(160,210,240,.35)"; x.fillRect(X, Y + h - 1 * s, w, 1 * s); x.fillRect(X, Y, 1 * s, h); x.fillRect(X + w - 1 * s, Y, 1 * s, h);
  }

  // Gradas: de atrás (estrecha) a delante (ancha). Devuelve anchos relativos y cuántas velas caben en cada una.
  function gradas(T, W) {
    const ancho = W >= 700, s = escala(W), cw = Math.min(W * (ancho ? .7 : .96), 900);
    const porFila = Math.max(3, Math.floor(cw * .82 / ((ancho ? 84 : 66) * s)));
    const out = [];
    for (let i = 0; i < T; i++) { const w = T === 1 ? .88 : .5 + .38 * i / (T - 1); out.push({ w, cap: Math.max(2, Math.round(porFila * w / .88)), sc: .84 + .18 * (T === 1 ? 1 : i / (T - 1)) }); }
    return out;
  }
  const capacidad = (T, W) => gradas(T, W).reduce((a, g) => a + g.cap, 0);
  function gradasPara(n, W, min, max) { let T = min; while (T < max && capacidad(T, W) < n) T++; return T; }
  function altoAltar(W, T) { const base = W >= 700 ? Math.min(780, W * .62) : W * 1.3; return base + Math.max(0, T - 3) * 46 * escala(W); }

  function repartir(n, gs) {
    const total = gs.reduce((a, g) => a + g.cap, 0), cuenta = gs.map(g => Math.floor(n * g.cap / total));
    let resto = n - cuenta.reduce((a, b) => a + b, 0);
    for (let i = gs.length - 1; resto > 0; i = (i - 1 + gs.length) % gs.length) if (cuenta[i] < gs[i].cap) { cuenta[i]++; resto--; }
    return cuenta;
  }

  // items: [{o: opciones de vela, d: datos de la vela o null}]
  function pintarAltar(x, W, H, dpr, items, cfg) {
    cfg = cfg || {};
    const ancho = W >= 700, s = escala(W), T = cfg.T || 3, th = (T > 3 ? 42 : 38) * s, dd = 10 * s;
    const H0 = altoAltar(W, 3), fy = H - H0 * (ancho ? .2 : .18), cY = fy - H0 * .1;
    x.fillStyle = "#0a0809"; x.fillRect(0, 0, W, H); let ci = null;
    if (cfg.ventana !== false) {
      const wx = W * (ancho ? .07 : .04), wy = H * .03, ww = W - 2 * wx, wh = fy - wy - 18 * s;
      ci = cielo(x, wx, wy, ww, wh, s, cfg.semilla);
      x.fillStyle = "rgba(255,255,255,.035)"; x.beginPath(); x.moveTo(wx + ww * .05, wy); x.lineTo(wx + ww * .2, wy); x.lineTo(wx + ww * .02, wy + wh); x.lineTo(wx - ww * .1, wy + wh); x.fill();
      x.fillStyle = "#0d0a09"; const m = 7 * s, n = ancho ? 4 : 3;
      for (let i = 1; i < n; i++) x.fillRect(wx + ww * i / n - m / 2, wy, m, wh);
      ci.est = ci.est.filter(e => { for (let i = 1; i < n; i++) if (Math.abs(e.x - (wx + ww * i / n)) < m) return false; return Math.abs(e.y - (wy + Math.min(wh * .22, 170 * s))) > m; });
      x.fillRect(wx, wy + Math.min(wh * .22, 170 * s) - m / 2, ww, m);
      x.strokeStyle = "#0d0a09"; x.lineWidth = 14 * s; x.strokeRect(wx, wy, ww, wh);
      x.fillStyle = "rgba(255,190,120,.12)"; for (let i = 1; i < n; i++) x.fillRect(wx + ww * i / n - m / 2, wy + wh * .5, 1 * s, wh * .5);
      x.fillStyle = "#16100d"; x.fillRect(wx - 16 * s, wy + wh, ww + 32 * s, 14 * s); x.fillStyle = "rgba(255,210,160,.12)"; x.fillRect(wx - 16 * s, wy + wh, ww + 32 * s, 1.5 * s);
    } else ci = cielo(x, 0, 0, W, fy, s, cfg.semilla);
    x.fillStyle = "#070506"; x.fillRect(0, fy, W, H - fy);
    let g = x.createLinearGradient(0, fy, 0, H); g.addColorStop(0, "rgba(40,30,50,.35)"); g.addColorStop(1, "rgba(7,5,6,0)"); x.fillStyle = g; x.fillRect(0, fy, W, H - fy);
    const cx = W / 2, cw = Math.min(W * (ancho ? .7 : .96), 900);
    V.sombra(x, cx, fy + (H - fy) * .35, cw * .6, 18 * s, .6);
    for (const d of [-1, 1]) vidrio(x, cx + d * (cw / 2 - 30 * s) - 7 * s, cY + dd, 14 * s, fy + (H - fy) * .3 - cY - dd, s);
    vidrio(x, cx - cw / 2, cY, cw, dd, s, true);
    const gs = gradas(T, W), cuenta = repartir(Math.min(items.length, gs.reduce((a, b) => a + b.cap, 0)), gs);
    const orden = items.map((it, i) => ({ it, i, h: V.alto(it.o, 1) })).sort((a, b) => b.h - a.h);
    const R = V.azar(cfg.semilla || 4), tmp = document.createElement("canvas"); tmp.width = x.canvas.width; tmp.height = x.canvas.height;
    const sil = document.createElement("canvas"); sil.width = tmp.width; sil.height = tmp.height;
    const tc = tmp.getContext("2d"), sc = sil.getContext("2d"), anclas = [], atras = [];
    let k = 0;
    gs.forEach((gr, i) => {
      const yT = cY - (T - i) * th, w = cw * gr.w, yb = yT + dd * .55;
      vidrio(x, cx - w / 2, yT, w, cY - yT, s, true);
      x.fillStyle = "rgba(220,240,255,.08)"; x.fillRect(cx - w / 2, yT, w, dd);
      const grupo = orden.slice(k, k + cuenta[i]); k += cuenta[i];
      for (let a = grupo.length - 1; a > 0; a--) { const b = Math.floor(R() * (a + 1)); [grupo[a], grupo[b]] = [grupo[b], grupo[a]]; }
      if (!grupo.length) return;
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, tmp.width, tmp.height); tc.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nuevas = [];
      const med = Math.min(w / 2 - Math.min(cw * .07, w / (grupo.length + 1)), (grupo.length - 1) * 92 * s / 2), x0 = cx - med, x1 = cx + med;
      grupo.forEach((p, j) => {
        const t = grupo.length === 1 ? .5 : j / (grupo.length - 1);
        let px = x0 + (x1 - x0) * t + (R() - .5) * cw * .01;
        // Que una vela no quede justo delante de otra de la grada de atrás: se aparta un poco hacia el lado con sitio.
        const sep = 38 * s * gr.sc, lim = w / 2 - 22 * s;
        // Solo si la de delante es alta: una vela baja delante de una alta deja ver la llama de atrás.
        for (const { x: q, h: hq } of atras) if (p.h > hq * .5 && Math.abs(px - q) < sep) {
          const d = (px === q ? (q <= cx ? 1 : -1) : Math.sign(px - q));
          px = Math.max(cx - lim, Math.min(cx + lim, q + d * sep));
        }
        nuevas.push({ x: px, h: p.h });
        const an = V.dibujar(tc, p.it.o, px, yb, s * gr.sc); an.d = p.it.d; an.apagada = p.it.o.apagada; an.mia = p.it.mia;
        anclas.push(an);
      });
      atras.push(...nuevas);
      x.save(); x.beginPath(); x.rect(cx - w / 2, yb, w, cY + dd - yb); x.clip(); x.globalAlpha = .2; x.setTransform(1, 0, 0, -1, 0, 2 * yb * dpr); x.drawImage(tmp, 0, 0); x.restore();
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(tmp, 0, 0); x.restore();
      sc.drawImage(tmp, 0, 0);
    });
    const vivas = anclas.filter(a => !a.apagada);
    // Con muchas velas, cada una aporta menos luz para que el conjunto no se queme.
    const dens = Math.min(1, Math.sqrt(10 / Math.max(1, vivas.length)));
    if (vivas.length) sumarLuz(x, dpr, sil, c => {
      vivas.forEach(a => V.luzFija(c, a, (a.mia ? 300 : 230) * a.k, (a.mia ? .12 : .07) * (a.mia ? 1 : dens)));
      c.globalCompositeOperation = "screen"; const am = c.createRadialGradient(cx, cY - th * 2, 0, cx, cY - th * 2, W * .55);
      am.addColorStop(0, "rgba(255,175,105," + Math.min(.16, .06 + vivas.length * .006).toFixed(3) + ")"); am.addColorStop(1, "rgba(255,175,105,0)"); c.fillStyle = am; c.fillRect(0, 0, W, H);
    });
    vineta(x, W, H, .3);
    if (cfg.fundido !== false) {
      const ar = .22, ab = .2, la = W >= 700 ? .1 : .05; fundir(x, W, H, ar, ab, la);
      if (ci) ci.est = ci.est.filter(e => e.y > H * ar * .8 && e.x > W * la * .8 && e.x < W * (1 - la * .8));
    }
    vivas.cielo = ci;
    return vivas;
  }

  // Suma la luz ambiente a la escena sin lavar el color de las velas: sobre su silueta (sil) solo cae una cuarta parte.
  function sumarLuz(x, dpr, sil, pintar) {
    const l = document.createElement("canvas"); l.width = x.canvas.width; l.height = x.canvas.height;
    const c = l.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); pintar(c);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-out"; c.globalAlpha = .75; c.drawImage(sil, 0, 0);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "lighter"; x.drawImage(l, 0, 0); x.restore();
  }

  function pintarCerca(x, W, H, dpr, o, d, maxS) {
    const s0 = escala(W);
    const ci = cielo(x, 0, 0, W, H * .8, s0, 31);
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(5,4,8,.35)"); g.addColorStop(.6, "rgba(5,4,8,.15)"); g.addColorStop(1, "rgba(5,4,8,.9)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const mY = H * .76;
    x.fillStyle = "#08070a"; x.fillRect(0, mY, W, H - mY);
    vidrio(x, -2, mY, W + 4, H - mY, s0, true);
    const baseY = mY + (H - mY) * .42;
    const s = Math.min(maxS || 3, (baseY - 28) / V.alto(o, 1), W / 120);
    const tmp = document.createElement("canvas"); tmp.width = x.canvas.width; tmp.height = x.canvas.height;
    const t = tmp.getContext("2d"); t.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = V.dibujar(t, o, W / 2, baseY, s);
    x.save(); x.setTransform(1, 0, 0, -1, 0, 2 * baseY * dpr); x.globalAlpha = .22; x.drawImage(tmp, 0, 0); x.restore();
    g = x.createLinearGradient(0, baseY, 0, H); g.addColorStop(0, "rgba(8,7,10,0)"); g.addColorStop(.6, "rgba(8,7,10,.7)"); g.addColorStop(1, "rgba(8,7,10,1)"); x.fillStyle = g; x.fillRect(0, baseY, W, H - baseY);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(tmp, 0, 0); x.restore();
    a.d = d || null; a.reflejo = baseY; a.apagada = o.apagada;
    if (!o.apagada) {
      sumarLuz(x, dpr, tmp, c => {
        V.luzFija(c, a, 260 * a.k, .06);
        c.globalCompositeOperation = "screen"; const am = c.createRadialGradient(W / 2, baseY - 60 * s, 0, W / 2, baseY - 60 * s, W * .7);
        am.addColorStop(0, "rgba(255,175,105,.16)"); am.addColorStop(1, "rgba(255,175,105,0)"); c.fillStyle = am; c.fillRect(0, 0, W, H);
      });
    }
    vineta(x, W, H, .45);
    const r = o.apagada ? [] : [a]; r.cielo = ci; return r;
  }

  // ---------- gestor de escenas ----------
  const todas = new Set(), visibles = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => { const sc = e.target._escena; if (e.isIntersecting) { visibles.add(sc); if (!sc.w) sc.construir(); } else visibles.delete(sc); }));
  const lejos = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) e.target._escena.liberar(); }), { rootMargin: "1600px 0px" });
  let espera = null;
  const ro = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => todas.forEach(sc => sc.ajustar()), 160); });

  class Escena {
    constructor(el, op) {
      this.el = el; this.op = op; el._escena = this; this.llamas = []; this.anclas = []; this.w = 0; this.fija = null;
      this.cv = document.createElement("canvas"); this.cv.setAttribute("aria-hidden", "true"); el.prepend(this.cv);
      if (op.ficha) { this.ficha = document.createElement("div"); this.ficha.className = "ficha"; el.append(this.ficha); this.eventos(); }
      this.anchoPrevio = el.clientWidth; this.cv.style.height = Math.round(op.alto(el.clientWidth || 360)) + "px";
      todas.add(this); io.observe(el); lejos.observe(el); ro.observe(el);
      // Si ya está a la vista, se dibuja sin esperar al observador.
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) { visibles.add(this); this.construir(); }
    }
    construir() {
      const w = this.el.clientWidth; if (!w) return;
      const h = Math.round(this.op.alto(w)), dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = w; this.h = h; this.dpr = dpr; this.anchoPrevio = w;
      this.est = this.est || document.createElement("canvas");
      for (const c of [this.cv, this.est]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      this.cv.style.height = h + "px";
      const x = this.est.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.anclas = this.op.pintar(x, w, h, dpr) || []; this.cielo = this.anclas.cielo || null;
      // Ninguna estrella animada encima de una vela.
      if (this.cielo) this.cielo.est = this.cielo.est.filter(e => !this.anclas.some(a => Math.abs(e.x - a.x) < a.W / 2 + 8 * a.k && e.y > a.fy - 40 * a.k && e.y < a.y + 6)); this.t = this.t || Math.random() * 100;
      this.llamas = this.anclas.map((a, i) => this.llamas[i] || V.estadoLlama(i * 31 + 7));
      this.frame(0);
      if (this.op.listo) this.op.listo(this);
    }
    // Deja abierta la ficha de una vela concreta (la recién pagada) y devuelve su ancla.
    resaltar(id) { const a = this.anclas.find(a => a.d && a.d.id === id); if (a && this.ficha) { this.fija = a; this.mostrar(a, true); } return a; }
    destruir() { todas.delete(this); visibles.delete(this); io.unobserve(this.el); lejos.unobserve(this.el); ro.unobserve(this.el); this.cv.remove(); if (this.ficha) this.ficha.remove(); this.est = null; this.w = 0; }
    liberar() { if (!this.w) return; this.cv.width = this.cv.height = 0; this.est = null; this.w = 0; }
    ajustar() { const w = this.el.clientWidth; if (Math.abs(w - this.anchoPrevio) < 8) return; this.anchoPrevio = w; this.cv.style.height = Math.round(this.op.alto(w)) + "px"; if (this.w || visibles.has(this)) this.construir(); }
    rehacer(op) { Object.assign(this.op, op); this.cv.style.height = Math.round(this.op.alto(this.el.clientWidth || 360)) + "px"; if (this.w || visibles.has(this)) this.construir(); }
    frame(dt) {
      const c = this.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.est, 0, 0); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.t += dt; if (this.cielo) animarCielo(c, this.cielo, this.t, dt, this.anclas);
      const dens = Math.min(1, Math.sqrt(8 / Math.max(1, this.anclas.length)));
      c.globalAlpha = dens; this.anclas.forEach((a, i) => { const f = this.llamas[i]; if (dt) V.avanzarLlama(f, dt); V.luz(c, a, f, 150 * a.k); }); c.globalAlpha = 1;
      this.anclas.forEach((a, i) => {
        const f = this.llamas[i];
        if (a.reflejo) { c.save(); c.globalCompositeOperation = "lighter"; const ry = 2 * a.reflejo - a.fy + 10 * a.k, g = c.createRadialGradient(a.fx, ry, 0, a.fx, ry, 26 * a.k); g.addColorStop(0, "rgba(255,190,110," + (.28 * f.I).toFixed(2) + ")"); g.addColorStop(1, "rgba(255,170,90,0)"); c.fillStyle = g; c.fillRect(a.fx - 30 * a.k, ry - 30 * a.k, 60 * a.k, 60 * a.k); c.restore(); }
        V.pintarLlama(c, a, f);
      });
    }
    buscar(px, py) {
      for (let i = this.anclas.length - 1; i >= 0; i--) {
        const a = this.anclas[i];
        if (a.d && Math.abs(px - a.x) < Math.max(a.W / 2 + 5, 13) && py > a.fy - 28 * a.k && py < a.y + 4) return a;
      }
      return null;
    }
    mostrar(a, fija) {
      const f = this.ficha; if (!a) { f.classList.remove("ver", "fija"); return; }
      f.replaceChildren(this.op.ficha(a.d)); f.classList.toggle("fija", !!fija);
      f.style.left = Math.max(125, Math.min(this.w - 125, a.x)) + "px"; f.style.top = Math.max(120, a.fy - 30 * a.k) + "px"; f.classList.add("ver");
    }
    eventos() {
      const pos = ev => { const r = this.cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
      this.cv.addEventListener("pointermove", ev => { if (ev.pointerType !== "mouse" || this.fija) return; const a = this.buscar(...pos(ev)); this.cv.style.cursor = a ? "pointer" : ""; this.mostrar(a); });
      this.cv.addEventListener("pointerleave", () => { if (!this.fija) this.mostrar(null); });
      this.cv.addEventListener("click", ev => {
        const a = this.buscar(...pos(ev));
        if (a && a === this.fija && this.op.abrir) { this.op.abrir(a.d); return; }
        this.fija = a; this.mostrar(a, !!a);
      });
      document.addEventListener("keydown", ev => { if (ev.key === "Escape" && this.fija) { this.fija = null; this.mostrar(null); } });
    }
  }
  let ultimo = 0;
  function bucle(ts) {
    const dt = Math.min(.05, (ts - ultimo) / 1000 || 0); ultimo = ts;
    visibles.forEach(sc => { if (sc.w) sc.frame(dt); });
    requestAnimationFrame(bucle);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(bucle);
  if (document.fonts) document.fonts.load('20px "Great Vibes"').then(() => todas.forEach(sc => { if (sc.w) sc.construir(); })).catch(() => {});

  G.VelarioEscena = { Escena, pintarAltar, pintarCerca, cielo, gradas, capacidad, gradasPara, altoAltar, escala };
})(window);
