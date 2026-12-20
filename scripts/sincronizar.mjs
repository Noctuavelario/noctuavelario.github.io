// Lee de Stripe los pagos completados y genera data/velas.json.
// Lo ejecuta la GitHub Action cada 10 minutos. Necesita STRIPE_SECRET_KEY
// (mejor una clave restringida con solo lectura de Checkout Sessions).
// Uso local de prueba: node scripts/sincronizar.mjs --prueba fichero-sesiones.json
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

// Importe (en céntimos) → [tipo, horas], por moneda. eur = web en español; usd = web en inglés (en/).
// 100 = primera vela (de un día). La vela para siempre no tiene precio fijo: cualquier importe desde ETERNA_DESDE.
const TIPOS = {
  eur: { 100: ["dia", 24], 200: ["dia", 24], 500: ["semana", 168], 900: ["memorial", 720] },
  usd: { 100: ["dia", 24], 300: ["dia", 24], 700: ["semana", 168], 1200: ["memorial", 720] }
};
const ETERNA_DESDE = { eur: 1500, usd: 1900 };
// Diseño que eligió el cliente: viaja a Stripe en client_reference_id, p. ej. f-pilar_c-burdeos_t-g_d-nombre_a-floristeria-luz
const DISENO = /^f-(pilar|vaso|fina)_c-(marfil|blanco|rojo|burdeos|rosa|lavanda|azul|celeste|salvia|miel|negro)_t-(p|m|g)_d-(no|lazo|dorado|ramita|nombre)(?:_a-[A-Za-z0-9_-]{1,40})?$/;
const DIAS_ATRAS = 62;          // memorial de 30 días + 30 días visible como "consumida"
const GUARDAR_TRAS_FIN = 30 * 86400000;
const SALIDA = "data/velas.json";

const PROHIBIDAS = ["puta", "puto", "mierda", "gilipollas", "cabron", "cabrón", "maricon", "maricón", "zorra",
  "subnormal", "retrasado", "nazi", "polla", "coño", "follar", "hijo de puta", "muerete", "muérete",
  "fuck", "shit", "bitch", "cunt", "whore", "slut", "nigger", "nigga", "faggot", "retard", "kill yourself", "kys"];

function limpia(t, max) {
  if (!t) return "";
  let s = String(t).replace(/https?:\/\/\S+|www\.\S+/gi, "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  const n = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (PROHIBIDAS.some(p => n.includes(p.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))) return "";
  return s;
}

function campo(sesion, clave) {
  const c = (sesion.custom_fields || []).find(f => f.key === clave);
  if (!c) return "";
  return c.text?.value ?? c.dropdown?.value ?? "";
}

export function aVela(sesion, ocultas) {
  // "no_payment_required" = vela regalada con un código de descuento del 100 % (aliados, sorteos).
  if (sesion.status !== "complete" || !["paid", "no_payment_required"].includes(sesion.payment_status)) return null;
  const moneda = (sesion.currency || "eur").toLowerCase(), importe = sesion.amount_subtotal ?? sesion.amount_total;
  const tipo = (TIPOS[moneda] || {})[importe] || (importe >= (ETERNA_DESDE[moneda] || Infinity) ? ["eterna", 876000] : null);
  if (!tipo) return null;
  const id = createHash("sha256").update(sesion.id).digest("hex").slice(0, 12);
  if (ocultas.has(id)) return null;
  const inicio = sesion.created * 1000;
  const v = { id, tipo: tipo[0], inicio, fin: inicio + tipo[1] * 3600000 };
  if (moneda === "usd") v.idioma = "en";
  const d = DISENO.exec(sesion.client_reference_id || "");
  if (d) Object.assign(v, { forma: d[1], color: d[2], tam: d[3], adorno: d[4] });
  if (campo(sesion, "muro") === "si") {
    const para = limpia(campo(sesion, "para"), 40);
    const mensaje = limpia(campo(sesion, "mensaje"), 140);
    if (para) v.para = para;
    if (mensaje) v.mensaje = mensaje;
  }
  return v;
}

async function sesionesDeStripe(clave) {
  const desde = Math.floor(Date.now() / 1000) - DIAS_ATRAS * 86400;
  const todas = [];
  let despuesDe = null;
  for (let pagina = 0; pagina < 50; pagina++) {
    const p = new URLSearchParams({ limit: "100", status: "complete", "created[gte]": String(desde) });
    if (despuesDe) p.set("starting_after", despuesDe);
    const r = await fetch("https://api.stripe.com/v1/checkout/sessions?" + p, {
      headers: { Authorization: "Bearer " + clave }
    });
    if (!r.ok) throw new Error("Stripe respondió " + r.status + ": " + (await r.text()).slice(0, 300));
    const j = await r.json();
    todas.push(...j.data);
    if (!j.has_more) break;
    despuesDe = j.data[j.data.length - 1].id;
  }
  return todas;
}

async function main() {
  const ocultas = new Set(existsSync("data/ocultas.txt")
    ? readFileSync("data/ocultas.txt", "utf8").split(/\s+/).filter(Boolean) : []);
  const i = process.argv.indexOf("--prueba");
  const sesiones = i > 0
    ? JSON.parse(readFileSync(process.argv[i + 1], "utf8"))
    : await sesionesDeStripe(process.env.STRIPE_SECRET_KEY || (() => { throw new Error("Falta STRIPE_SECRET_KEY"); })());
  const ahora = Date.now();
  const nuevas = sesiones.map(s => aVela(s, ocultas)).filter(v => v && v.fin + GUARDAR_TRAS_FIN > ahora);
  // Los memoriales permanentes se conservan aunque su pago sea más antiguo que la ventana de búsqueda.
  const previas = existsSync(SALIDA) ? (JSON.parse(readFileSync(SALIDA, "utf8")).velas || []) : [];
  const ids = new Set(nuevas.map(v => v.id));
  const eternas = previas.filter(v => v.tipo === "eterna" && !ids.has(v.id) && !ocultas.has(v.id));
  const velas = [...nuevas, ...eternas].sort((a, b) => b.inicio - a.inicio);
  const nuevo = JSON.stringify({ velas }, null, 1);
  const viejo = existsSync(SALIDA) ? JSON.stringify({ velas: JSON.parse(readFileSync(SALIDA, "utf8")).velas || [] }, null, 1) : "";
  if (nuevo === viejo) { console.log("Sin cambios (" + velas.length + " velas)"); return; }
  writeFileSync(SALIDA, JSON.stringify({ actualizado: new Date(ahora).toISOString(), velas }, null, 1) + "\n");
  console.log("Actualizado: " + velas.length + " velas");
}

if (import.meta.url === "file://" + process.argv[1]) main().catch(e => { console.error(e.message); process.exit(1); });
