// Dibujo de velas en canvas: cera translúcida, gotas, adornos y llama animada con movimiento irregular.
// Velas.dibujar(ctx, {forma, color, tam, frac, adorno, nombre, seed}, x, ybase, escala) devuelve un "ancla" para pintar la llama.
(function (G) {
  const PAL = [["marfil","Marfil","#efe3cf"],["blanco","Blanco","#f7f3ea"],["rojo","Rojo","#b5302a"],["burdeos","Burdeos","#6d1b26"],
    ["rosa","Rosa","#e3a1a6"],["lavanda","Lavanda","#a794c8"],["azul","Azul noche","#2e4777"],["celeste","Celeste","#93bfdc"],
    ["salvia","Verde salvia","#8ea686"],["miel","Miel","#d9a441"],["negro","Negro","#2b2727"]];
  const COL = Object.fromEntries(PAL.map(p => [p[0], p[2]]));
  const DIM = {
    pilar: { w: { p: 24, m: 32, g: 42 }, h: { p: 56, m: 84, g: 112 } },
    fina:  { w: { p: 9, m: 11, g: 13 },  h: { p: 74, m: 100, g: 124 } },
    vaso:  { w: { p: 30, m: 38, g: 48 }, h: { p: 36, m: 46, g: 58 } }
  };
  const PI = Math.PI, TAU = PI * 2;
  const RGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezc = (h, k) => { const c = RGB(h), o = k > 0 ? 255 : 0, a = Math.min(1, Math.abs(k)); return c.map(v => Math.round(v + (o - v) * a)); };
  const sh = (h, k) => "rgb(" + mezc(h, k).join(",") + ")";
  const rgba = (h, a, k) => "rgba(" + mezc(h, k || 0).join(",") + "," + a + ")";
  // Color puro de la cera (su canal más alto, a 255): sirve para aclararla y para teñir la luz que la atraviesa.
  const puro = h => { const c = RGB(h), m = Math.max(...c, 1); return c.map(v => v / m); };
  // Como sh, pero al aclarar tira hacia el color puro y no hacia el blanco: así un azul encendido sigue siendo azul.
  // Las ceras muy oscuras (negro, burdeos) se aclaran menos.
  const cera = (h, k) => {
    if (k <= 0) return sh(h, k);
    const c = RGB(h), p = puro(h), a = Math.min(1, k * (lum(h) < 60 ? .55 : 1));
    return "rgb(" + c.map((v, i) => Math.round(v + (255 * (p[i] * .7 + .3) - v) * a)).join(",") + ")";
  };
  // Luz cálida de la llama teñida por la cera; en las ceras oscuras entra menos luz.
  const brillo = (h, a) => {
    const p = puro(h), l = [255, 214, 160];
    return "rgba(" + l.map((v, i) => Math.round(v * p[i])).join(",") + "," + (a * Math.pow(lum(h) / 255, .6)).toFixed(3) + ")";
  };
  const lum = h => { const [r, g, b] = RGB(h); return .3 * r + .59 * g + .11 * b; };
  const azar = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  let TEX = null;
  function textura() {
    if (TEX) return TEX;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), d = x.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = 70 + Math.random() * 115; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); TEX = c; return c;
  }
  function texturar(ctx, p, a, modo) {
    ctx.save(); ctx.clip(p); ctx.globalAlpha = a; ctx.globalCompositeOperation = modo || "overlay";
    ctx.fillStyle = ctx.createPattern(textura(), "repeat"); ctx.fill(p); ctx.restore();
  }
  function sombra(ctx, x, y, rx, ry, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, "rgba(0,0,0," + a + ")"); g.addColorStop(.55, "rgba(0,0,0," + a * .45 + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function cil(x, top, W, bottom, ry, ryb) {
    const p = new Path2D(), L = x - W / 2, R = x + W / 2;
    p.moveTo(L, top); p.lineTo(L, bottom - ryb); p.ellipse(x, bottom - ryb, W / 2, ryb, 0, PI, 0, true);
    p.lineTo(R, top); p.ellipse(x, top, W / 2, ry, 0, 0, PI, false); p.closePath(); return p;
  }
  function gradCil(ctx, L, W, col, f) {
    const g = ctx.createLinearGradient(L, 0, L + W, 0);
    [[0,-.62],[.1,-.36],[.3,.0],[.44,.18],[.52,.25],[.62,.1],[.82,-.24],[1,-.66]].forEach(([o, k]) => g.addColorStop(o, cera(col, k * (f || 1))));
    return g;
  }
  const LATON = ["#2e200c","#7a5a26","#e9cf86","#fff2c4","#c79f4c","#6a4c1c","#2a1c0a"];
  const ORO = ["#4a3712","#b8923e","#f7e3a1","#d6b25e","#8a6a2a","#3e2d0e"];
  function gradMetal(ctx, L, W, cols) { const g = ctx.createLinearGradient(L, 0, L + W, 0); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; }

  function sombrear(ctx, p, x, top, W, bottom, c) {
    const L = x - W / 2, H = bottom - top;
    ctx.fillStyle = gradCil(ctx, L, W, c); ctx.fill(p);
    ctx.save(); ctx.clip(p);
    let v = ctx.createLinearGradient(0, top, 0, top + Math.min(H, W * 2.4));
    v.addColorStop(0, brillo(c, .42)); v.addColorStop(.35, brillo(c, .12)); v.addColorStop(1, brillo(c, 0));
    ctx.globalCompositeOperation = "screen"; ctx.fillStyle = v; ctx.fillRect(L - 6, top - 20, W + 12, H + 40);
    ctx.globalCompositeOperation = "multiply";
    v = ctx.createLinearGradient(0, bottom - H * .4, 0, bottom); v.addColorStop(0, "#fff"); v.addColorStop(1, "#746c68");
    ctx.fillStyle = v; ctx.fillRect(L - 6, bottom - H * .4, W + 12, H * .4 + 6);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = .05; ctx.strokeStyle = "#fff"; ctx.lineWidth = .6;
    for (let i = 1; i < 6; i++) { const xx = L + W * i / 6 + (i % 2) * 1.3; ctx.beginPath(); ctx.moveTo(xx, top); ctx.lineTo(xx + .6, bottom); ctx.stroke(); }
    ctx.restore();
    texturar(ctx, p, .07);
  }
  function tapa(ctx, x, top, W, ry, c, R) {
    ctx.save();
    let g = ctx.createRadialGradient(x, top, 0, x, top, W / 2);
    g.addColorStop(0, "rgba(255,238,200,1)"); g.addColorStop(.5, cera(c, .42)); g.addColorStop(1, cera(c, .08));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, top, W / 2, ry, 0, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(x, top - ry * .1, 0, x, top + ry * .1, W * .42);
    g.addColorStop(0, "rgba(255,246,220,.95)"); g.addColorStop(1, rgba(c, .55, .28));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, top + ry * .14, W / 2 * .78, ry * .68, 0, 0, TAU); ctx.fill();
    const lw = Math.max(.8, W * .06);
    ctx.lineWidth = lw; ctx.strokeStyle = "rgba(255,228,175,.8)";
    ctx.beginPath(); ctx.ellipse(x, top, W / 2 - lw / 2, ry - lw / 2, 0, PI, TAU); ctx.stroke();
    ctx.lineWidth = Math.max(.7, W * .045); ctx.strokeStyle = sh(c, .4);
    ctx.beginPath(); ctx.ellipse(x, top, W / 2 - lw / 2, ry - lw / 2, 0, 0, PI); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = PI + R() * PI, bx = x + Math.cos(a) * W / 2 * .92, by = top + Math.sin(a) * ry * .92;
      ctx.fillStyle = rgba(c, .55, .35); ctx.beginPath(); ctx.ellipse(bx, by - ry * .05, W * .07, ry * .22, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function gotas(ctx, c, x, top, W, ry, maxY, R, s, n) {
    n = n == null ? 2 + Math.floor(R() * 4) : n;
    for (let i = 0; i < n; i++) {
      const u = i < 2 ? (i ? 1 : -1) * (.8 + R() * .17) : R() * 1.5 - .75;
      const x0 = x + u * W / 2 * .95, y0 = top + ry * Math.sqrt(Math.max(0, 1 - u * u)) - ry * .25;
      const dw = (1.6 + R() * 2.2) * s * Math.sqrt(Math.max(.3, W / (32 * s)));
      const len = Math.min(maxY - y0 - dw, 2 * s + Math.pow(R(), 1.3) * (maxY - top) * .8);
      if (len < dw) continue;
      const p = new Path2D(); p.moveTo(x0 - dw * .55, y0);
      p.bezierCurveTo(x0 - dw * .5, y0 + len * .35, x0 - dw * .3, y0 + len * .7, x0 - dw * .45, y0 + len);
      p.ellipse(x0, y0 + len, dw * .45, dw * .55, 0, PI, 0, true);
      p.bezierCurveTo(x0 + dw * .3, y0 + len * .7, x0 + dw * .5, y0 + len * .35, x0 + dw * .55, y0); p.closePath();
      const b = .08 - Math.abs(u) * .5;
      ctx.save(); ctx.translate(.9 * s, .9 * s); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fill(p); ctx.restore();
      const g = ctx.createLinearGradient(x0 - dw / 2, 0, x0 + dw / 2, 0);
      g.addColorStop(0, sh(c, b - .22)); g.addColorStop(.38, cera(c, b + .28)); g.addColorStop(1, sh(c, b - .32));
      ctx.fillStyle = g; ctx.fill(p);
      ctx.save(); ctx.clip(p); ctx.globalCompositeOperation = "screen";
      const v = ctx.createLinearGradient(0, y0, 0, y0 + len); v.addColorStop(0, brillo(c, .38)); v.addColorStop(1, brillo(c, 0));
      ctx.fillStyle = v; ctx.fillRect(x0 - dw, y0, dw * 2, len + dw); ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,.38)"; ctx.lineWidth = .55 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x0 - dw * .18, y0 + dw); ctx.lineTo(x0 - dw * .14, y0 + len - dw * .2); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(x0 - dw * .16, y0 + len - dw * .05, dw * .14, 0, TAU); ctx.fill();
    }
  }
  function charco(ctx, c, x, y, W, R, s) {
    const rx = W * .6 + R() * W * .25, ry = W * .13, f1 = R() * 6, f2 = R() * 6;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, sh(c, .12)); g.addColorStop(1, sh(c, -.25));
    ctx.fillStyle = g; ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const a = i / 32 * TAU, r = 1 + Math.sin(a * 3 + f1) * .09 + Math.sin(a * 5 + f2) * .06;
      const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = rgba(c, .55, .45); ctx.lineWidth = .6 * s; ctx.stroke(); ctx.restore();
  }
  function mecha(ctx, x, y, s) {
    const ex = x + 1.4 * s, ey = y - 7 * s;
    ctx.save(); ctx.strokeStyle = "#140d08"; ctx.lineWidth = 1.5 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + .2 * s, y - 4 * s, ex, ey); ctx.stroke();
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 1.7 * s); g.addColorStop(0, "#ffb060"); g.addColorStop(1, "rgba(255,90,20,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, 1.7 * s, 0, TAU); ctx.fill(); ctx.restore();
    return { x: ex - .3 * s, y: ey + 2.6 * s };
  }

  // Adornos
  function banda(ctx, x, y1, y2, W, ry, fill) {
    const p = new Path2D(), L = x - W / 2, R = x + W / 2;
    p.moveTo(L, y1); p.ellipse(x, y1, W / 2, ry, 0, PI, 0, true); p.lineTo(R, y2); p.ellipse(x, y2, W / 2, ry, 0, 0, PI, false); p.closePath();
    ctx.fillStyle = fill; ctx.fill(p); return p;
  }
  function lazo(ctx, x, y, s, col) {
    const loop = d => {
      ctx.save(); ctx.translate(x + d * 5.5 * s, y - 1 * s); ctx.rotate(d * -.35);
      const g = ctx.createRadialGradient(-d * 2 * s, -1 * s, 0, 0, 0, 7 * s);
      g.addColorStop(0, sh(col, .4)); g.addColorStop(.6, col); g.addColorStop(1, sh(col, -.5));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 6.5 * s, 3.8 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = sh(col, -.6); ctx.beginPath(); ctx.ellipse(-d * 1.4 * s, .3 * s, 2.6 * s, 1.1 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    };
    const cola = d => {
      ctx.beginPath(); ctx.moveTo(x + d * 1 * s, y); ctx.quadraticCurveTo(x + d * 4 * s, y + 6 * s, x + d * 6.5 * s, y + 12 * s);
      ctx.lineTo(x + d * 4.4 * s, y + 10.8 * s); ctx.lineTo(x + d * 3.4 * s, y + 13.2 * s);
      ctx.quadraticCurveTo(x + d * 2 * s, y + 6 * s, x - d * 1 * s, y + 1 * s); ctx.closePath();
      ctx.fillStyle = sh(col, d > 0 ? -.3 : -.05); ctx.fill();
    };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 2 * s; ctx.shadowOffsetY = .8 * s;
    cola(-1); cola(1); loop(-1); loop(1);
    const g = ctx.createRadialGradient(x - .6 * s, y - .6 * s, 0, x, y, 2.8 * s); g.addColorStop(0, sh(col, .35)); g.addColorStop(1, sh(col, -.45));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 2.4 * s, 2.8 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  function ramita(ctx, x, y, s, R) {
    ctx.save(); ctx.lineCap = "round";
    const x0 = x - 4 * s, y0 = y + 5 * s, x1 = x + 9 * s, y1 = y - 18 * s, cx = x + 6 * s, cy = y - 2 * s;
    ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 2 * s; ctx.shadowOffsetY = .6 * s;
    ctx.strokeStyle = "#5d6b4f"; ctx.lineWidth = .9 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    for (let i = 1; i <= 5; i++) {
      const t = i / 6, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const d = i % 2 ? -1 : 1, r = (3.9 - t * 1.5) * s, lx = px + d * r * 1.2, ly = py + r * .2;
      const g = ctx.createRadialGradient(lx - r * .3, ly - r * .3, 0, lx, ly, r * 1.1);
      g.addColorStop(0, "#c2cdb8"); g.addColorStop(.6, "#829b7b"); g.addColorStop(1, "#4d6450");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(lx, ly, r * 1.15, r * .72, d * .5, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(60,80,58,.6)"; ctx.lineWidth = .4 * s; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx + d * r * .9, ly + d * r * .3); ctx.stroke();
    }
    ctx.shadowColor = "transparent";
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#f2e6cb" : "#e3c993"; ctx.beginPath(); ctx.arc(x1 + (R() - .5) * 6 * s, y1 + (R() - .3) * 6 * s, 1.15 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function cordel(ctx, x, yb, W, ry, s) {
    banda(ctx, x, yb - 1.6 * s, yb + 1.6 * s, W + 1.2 * s, ry, gradCil(ctx, x - W / 2, W, "#b89a68", .8));
    ctx.save(); ctx.strokeStyle = "rgba(60,40,20,.45)"; ctx.lineWidth = .5 * s;
    for (let i = -3; i <= 3; i++) { const xx = x + i * W / 8; ctx.beginPath(); ctx.moveTo(xx - 1 * s, yb - 1.4 * s + ry); ctx.lineTo(xx + 1 * s, yb + 1.4 * s + ry); ctx.stroke(); }
    ctx.restore();
  }
  function grabar(ctx, txt, x, y, maxW, size, oscuro) {
    if (!txt) return;
    ctx.save(); ctx.font = size + 'px "Great Vibes", "Segoe Script", cursive'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(txt).width, k = Math.min(1, maxW / w); ctx.translate(x, y); ctx.scale(k, 1);
    if (oscuro) { ctx.fillStyle = "#4a2f17"; ctx.fillText(txt, 0, 0); ctx.restore(); return; }
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillText(txt, .7, .9);
    const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, "#fff3c6"); g.addColorStop(.5, "#d9ad4f"); g.addColorStop(1, "#8a6420");
    ctx.fillStyle = g; ctx.fillText(txt, 0, 0); ctx.restore();
  }
  const colLazo = c => lum(c) > 140 ? "#7b1830" : "#efe2c4";

  function adornoCuerpo(ctx, o, x, top, W, ry, bottom, s, R) {
    const H = bottom - top, ad = o.adorno;
    if (!ad) return;
    if (ad === "nombre") {
      const size = Math.min(W * .45, 17 * s);
      if (H > size * 2.2 && o.nombre) grabar(ctx, o.nombre, x, top + H * .5, W * .84, size);
      return;
    }
    const yb = top + Math.max(ry * 2 + 5 * s, H * .48);
    if (yb + 6 * s > bottom - ry) return;
    if (ad === "lazo") {
      const col = colLazo(o.color);
      banda(ctx, x, yb - 2.6 * s, yb + 2.6 * s, W + 1.4 * s, ry, gradCil(ctx, x - W / 2, W, col));
      lazo(ctx, x, yb + ry, s * Math.min(1.1, Math.max(.7, W / (34 * s))), col);
    } else if (ad === "dorado") {
      for (const d of [-3.2, 3.2]) banda(ctx, x, yb + d * s - .9 * s, yb + d * s + .9 * s, W + .8 * s, ry, gradMetal(ctx, x - W / 2, W, ORO));
    } else if (ad === "ramita") {
      cordel(ctx, x, yb, W, ry, s); ramita(ctx, x, yb + ry, s * Math.min(1, Math.max(.7, W / (34 * s))), R);
    }
  }

  // Formas
  function pilar(ctx, o, x, y, s) {
    const R = azar(o.seed), W = DIM.pilar.w[o.tam] * s, Hm = DIM.pilar.h[o.tam] * s, H = Hm * (.3 + .7 * o.frac);
    const top = y - H, ry = W * .17, ryb = ry * .85, c = o.color;
    sombra(ctx, x, y - ryb * .3, W * 1.05, W * .22, .6);
    if (o.frac < .92) charco(ctx, c, x, y - ryb, W, R, s);
    const p = cil(x, top, W, y, ry, ryb);
    sombrear(ctx, p, x, top, W, y, c);
    gotas(ctx, c, x, top, W, ry, y - ryb, R, s);
    adornoCuerpo(ctx, o, x, top, W, ry, y, s, R);
    tapa(ctx, x, top, W, ry, c, R);
    const m = mecha(ctx, x, top + ry * .25, s);
    return { x, y, top, W, H, fx: m.x, fy: m.y, k: s * (.85 + .15 * W / (34 * s)), forma: "pilar" };
  }
  function candelero(ctx, x, y, s) {
    ctx.save();
    let w = 32 * s;
    ctx.fillStyle = gradMetal(ctx, x - w / 2, w, LATON);
    ctx.beginPath(); ctx.ellipse(x, y - 3 * s, w / 2, 5.5 * s, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - 6 * s, w * .36, 4.2 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,240,200,.35)"; ctx.beginPath(); ctx.ellipse(x - w * .08, y - 7.5 * s, w * .2, 1.4 * s, 0, 0, TAU); ctx.fill();
    w = 5 * s; ctx.fillStyle = gradMetal(ctx, x - w / 2, w, LATON); ctx.fillRect(x - w / 2, y - 27 * s, w, 20 * s);
    for (const [yy, rx, ryy] of [[-10, 4.5, 2.4], [-17, 5.5, 3.2], [-24, 4, 2]]) {
      ctx.fillStyle = gradMetal(ctx, x - rx * s, rx * 2 * s, LATON); ctx.beginPath(); ctx.ellipse(x, y + yy * s, rx * s, ryy * s, 0, 0, TAU); ctx.fill();
    }
    w = 22 * s; ctx.fillStyle = gradMetal(ctx, x - w / 2, w, LATON);
    ctx.beginPath(); ctx.ellipse(x, y - 27 * s, w / 2, 3 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(255,236,180,.6)"; ctx.lineWidth = .7 * s; ctx.beginPath(); ctx.ellipse(x, y - 27.5 * s, w / 2 - .5 * s, 2.5 * s, 0, PI, TAU); ctx.stroke();
    ctx.restore();
  }
  function fina(ctx, o, x, y, s) {
    const R = azar(o.seed), W = DIM.fina.w[o.tam] * s, H = DIM.fina.h[o.tam] * s * (.25 + .75 * o.frac), c = o.color;
    sombra(ctx, x, y - 1 * s, 26 * s, 6 * s, .6);
    candelero(ctx, x, y, s);
    const bot = y - 28 * s, top = bot - H, ry = W * .22, Wt = W * .86;
    const p = new Path2D(); p.moveTo(x - Wt / 2, top); p.lineTo(x - W / 2, bot); p.lineTo(x + W / 2, bot); p.lineTo(x + Wt / 2, top);
    p.ellipse(x, top, Wt / 2, ry, 0, 0, PI, false); p.closePath();
    sombrear(ctx, p, x, top, W, bot, c);
    const w = W + 5 * s; ctx.fillStyle = gradMetal(ctx, x - w / 2, w, LATON); ctx.fillRect(x - w / 2, bot - 3 * s, w, 3.5 * s);
    gotas(ctx, c, x, top, Wt, ry, bot + 2 * s, R, s * .8, 1 + Math.floor(R() * 3));
    if (o.frac < .9) { ctx.fillStyle = sh(c, .05); ctx.beginPath(); ctx.ellipse(x + 3 * s, bot + 1.5 * s, 4 * s, 1.4 * s, 0, 0, TAU); ctx.fill(); }
    if (o.adorno === "dorado" || o.adorno === "lazo") {
      const yb = top + H * .55;
      if (o.adorno === "dorado") banda(ctx, x, yb - .8 * s, yb + .8 * s, W + .6 * s, ry, gradMetal(ctx, x - W / 2, W, ORO));
      else { const col = colLazo(c); banda(ctx, x, yb - 1.6 * s, yb + 1.6 * s, W + 1 * s, ry, gradCil(ctx, x - W / 2, W, col)); lazo(ctx, x, yb + ry, s * .6, col); }
    }
    tapa(ctx, x, top, Wt, ry, c, R);
    const m = mecha(ctx, x, top + ry * .2, s * .85);
    return { x, y, top, W: Wt, H: H + 28 * s, fx: m.x, fy: m.y, k: s * .78, forma: "fina" };
  }
  function vaso(ctx, o, x, y, s) {
    const R = azar(o.seed), W = DIM.vaso.w[o.tam] * s, H = DIM.vaso.h[o.tam] * s, ry = W * .16, ryb = ry * .9, top = y - H, L = x - W / 2, c = o.color;
    sombra(ctx, x, y - ryb * .3, W * 1.05, W * .22, .55);
    const jar = cil(x, top, W, y, ry, ryb);
    ctx.fillStyle = "rgba(28,20,16,.6)"; ctx.fill(jar);
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.ellipse(x, top, W / 2, ry, 0, PI, TAU); ctx.fill(); ctx.restore();
    const base = y - 4.5 * s, Wi = W - 3.2 * s, wl = base - (H - 11 * s) * (.12 + .8 * o.frac);
    const wax = cil(x, wl, Wi, base, ry * .95, ryb * .95);
    sombrear(ctx, wax, x, wl, Wi, base, c);
    tapa(ctx, x, wl, Wi, ry * .95, c, R);
    ctx.save(); ctx.clip(jar); ctx.globalCompositeOperation = "screen";
    let g = ctx.createRadialGradient(x, wl - 7 * s, 0, x, wl - 7 * s, W * .95);
    g.addColorStop(0, brillo(c, .36)); g.addColorStop(1, brillo(c, 0));
    ctx.fillStyle = g; ctx.fillRect(L - 5, top - ry - 5, W + 10, H + ry + 10);
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(120,110,100,.5)"; ctx.fillRect(L, top - ry, W, 4 * s + ry);
    ctx.restore();
    const m = mecha(ctx, x, wl + ry * .2, s);
    ctx.save(); ctx.clip(jar);
    g = ctx.createLinearGradient(L, 0, L + W, 0);
    [[0,.16],[.07,.03],[.14,.26],[.2,0],[.78,0],[.86,.12],[.93,.03],[1,.15]].forEach(([o2, a]) => g.addColorStop(o2, "rgba(255,255,255," + a + ")"));
    ctx.fillStyle = g; ctx.fillRect(L, top - ry, W, H + ry);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.ellipse(x, y - ryb - 1.5 * s, W / 2, ryb + 1.5 * s, 0, 0, PI); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,244,225,.6)"; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.ellipse(x, top, W / 2 - .5 * s, ry - .4 * s, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = .8 * s; ctx.stroke(jar);
    const ad = o.adorno;
    if (ad === "dorado") banda(ctx, x, top - .2 * s, top + 3 * s, W + .4 * s, ry, gradMetal(ctx, L, W, ORO));
    if (ad === "lazo" || ad === "ramita") {
      cordel(ctx, x, top + 6 * s, W, ry, s);
      if (ad === "lazo") lazo(ctx, x, top + 6 * s + ry, s * .75, "#b89a68"); else ramita(ctx, x + 2 * s, top + 6 * s + ry, s * .8, R);
    }
    if (ad === "nombre" && o.nombre) {
      const lw = W * .7, lh = H * .32, ly = top + H * .52;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 2 * s;
      g = ctx.createLinearGradient(x - lw / 2, 0, x + lw / 2, 0); g.addColorStop(0, "#cbbfa6"); g.addColorStop(.45, "#f3ead8"); g.addColorStop(1, "#bfb299");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - lw / 2, ly - lh / 2, lw, lh, 2 * s) : ctx.rect(x - lw / 2, ly - lh / 2, lw, lh); ctx.fill(); ctx.restore();
      ctx.strokeStyle = "rgba(150,110,60,.6)"; ctx.lineWidth = .5 * s; ctx.strokeRect(x - lw / 2 + 1.5 * s, ly - lh / 2 + 1.5 * s, lw - 3 * s, lh - 3 * s);
      grabar(ctx, o.nombre, x, ly + .5 * s, lw * .86, Math.min(lh * .7, 14 * s), true);
    }
    return { x, y, top: wl, W: Wi, H, fx: m.x, fy: m.y, k: s * .95, forma: "vaso" };
  }
  const FORMAS = { pilar, fina, vaso };
  function dibujar(ctx, o, x, y, s) { return FORMAS[o.forma](ctx, o, x, y, s); }
  function alto(o, s) { const d = DIM[o.forma]; return d.h[o.tam] * s + (o.forma === "fina" ? 28 * s : 0) + 34 * s; }

  // Llama
  const hash = n => { n = (n << 13) ^ n; return 1 - ((Math.imul(n, Math.imul(Math.imul(n, n), 15731) + 789221) + 1376312589) & 0x7fffffff) / 1073741824; };
  const ruido = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i + s * 57) * (1 - u) + hash(i + 1 + s * 57) * u; };
  function estadoLlama(seed) { return { s: (seed * 7) % 997, t: Math.random() * 80, sw: 0, racha: 0, dir: 1, rl: 1, sx: 0, mx: 0, hk: 1, wk: 1, I: 1 }; }
  function avanzarLlama(f, dt) {
    f.t += dt; const t = f.t, s = f.s;
    if (f.racha <= 0 && Math.random() < dt * .1) { f.racha = f.rl = .45 + Math.random() * .8; f.dir = Math.random() < .5 ? -1 : 1; }
    let g = 0; if (f.racha > 0) { f.racha -= dt; g = Math.sin((1 - Math.max(0, f.racha) / f.rl) * PI) * (1 + .5 * ruido(t * 25, s + 4)); }
    const sway = ruido(t * .9, s) * .45 + ruido(t * 2.9, s + 7) * .22 + ruido(t * 8.5, s + 3) * .07 + g * f.dir * .85;
    f.sw += (sway - f.sw) * Math.min(1, dt * 4.5); f.sx = sway; f.mx = f.sw;
    f.hk = 1 + ruido(t * 1.4, s + 11) * .1 + ruido(t * 5.7, s + 5) * .06 + ruido(t * 15, s + 2) * .03 - g * .22;
    f.wk = 1 + ruido(t * 3.3, s + 13) * .05 + g * .12;
    f.I = Math.max(.5, Math.min(1.15, .9 + (f.hk - 1) * 1.6 + ruido(t * 11, s + 9) * .05));
  }
  function forma(ctx, w, h, sx, mx) {
    const b = h * .12; ctx.beginPath(); ctx.moveTo(0, b);
    ctx.bezierCurveTo(w * 1.12, b, w * 1.02 + mx, -h * .42, sx, -h);
    ctx.bezierCurveTo(-w * 1.02 + mx, -h * .42, -w * 1.12, b, 0, b); ctx.closePath();
  }
  function pintarLlama(ctx, a, f) {
    const k = a.k, w = 4.3 * k * f.wk, h = 21 * k * f.hk, sx = f.sx * w * 1.4, mx = f.mx * w * .8;
    ctx.save(); ctx.translate(a.fx, a.fy); ctx.globalCompositeOperation = "lighter";
    let g = ctx.createRadialGradient(0, -h * .45, 0, 0, -h * .45, h * 2.6);
    g.addColorStop(0, "rgba(255,170,80," + (.2 * f.I) + ")"); g.addColorStop(.4, "rgba(255,140,60," + (.1 * f.I) + ")"); g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = g; ctx.fillRect(-h * 2.6, -h * 3.1, h * 5.2, h * 5.2);
    forma(ctx, w * 1.55, h * 1.12, sx * 1.1, mx * 1.1);
    g = ctx.createRadialGradient(sx * .3, -h * .4, 0, sx * .3, -h * .4, h * .9); g.addColorStop(0, "rgba(255,150,50,.35)"); g.addColorStop(1, "rgba(255,90,20,0)");
    ctx.fillStyle = g; ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    forma(ctx, w, h, sx, mx);
    g = ctx.createLinearGradient(0, -h, 0, h * .12);
    g.addColorStop(0, "rgba(255,110,30,0)"); g.addColorStop(.1, "rgba(255,140,45,.7)"); g.addColorStop(.32, "rgba(255,200,95,.97)");
    g.addColorStop(.62, "rgba(255,236,170,1)"); g.addColorStop(.84, "rgba(255,214,150,.75)"); g.addColorStop(1, "rgba(110,140,255,.25)");
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.translate(0, h * .02); forma(ctx, w * .55, h * .6, sx * .45, mx * .45);
    g = ctx.createRadialGradient(sx * .12, -h * .25, 0, sx * .12, -h * .25, h * .45);
    g.addColorStop(0, "rgba(255,255,248,1)"); g.addColorStop(.6, "rgba(255,250,225,.8)"); g.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    g = ctx.createRadialGradient(0, -h * .03, 0, 0, -h * .03, w * .55); g.addColorStop(0, "rgba(120,70,40,.45)"); g.addColorStop(1, "rgba(120,70,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -h * .03, w * .45, h * .12, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = "lighter";
    g = ctx.createRadialGradient(0, h * .05, 0, 0, h * .05, w * .9); g.addColorStop(0, "rgba(70,110,255,.5)"); g.addColorStop(1, "rgba(70,110,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, h * .05, w * .9, h * .1, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function luz(ctx, a, f, r) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const al = Math.max(0, .045 + .08 * (f.I - .8)), cy = a.fy - 6 * a.k;
    let g = ctx.createRadialGradient(a.fx, cy, 0, a.fx, cy, r); g.addColorStop(0, "rgba(255,170,90," + al + ")"); g.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = g; ctx.fillRect(a.fx - r, cy - r, 2 * r, 2 * r);
    const rr = a.W * .8; g = ctx.createRadialGradient(a.x, a.top, 0, a.x, a.top, rr);
    g.addColorStop(0, "rgba(255,200,130," + (.12 * f.I) + ")"); g.addColorStop(1, "rgba(255,190,120,0)");
    ctx.fillStyle = g; ctx.fillRect(a.x - rr, a.top - rr, 2 * rr, 2 * rr); ctx.restore();
  }
  function luzFija(ctx, a, r, al) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const cy = a.fy - 8 * a.k;
    const g = ctx.createRadialGradient(a.fx, cy, 0, a.fx, cy, r); g.addColorStop(0, "rgba(255,165,85," + al + ")"); g.addColorStop(.5, "rgba(255,150,70," + al * .35 + ")"); g.addColorStop(1, "rgba(255,140,60,0)");
    ctx.fillStyle = g; ctx.fillRect(a.fx - r, cy - r, 2 * r, 2 * r); ctx.restore();
  }

  G.Velas = { PAL, COL, DIM, dibujar, alto, estadoLlama, avanzarLlama, pintarLlama, luz, luzFija, azar, sh, rgba, textura, sombra, gradMetal, LATON, ORO, ruido };
})(window);
