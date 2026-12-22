// Crea en Stripe los productos y sus enlaces de pago (Payment Links) y los escribe en js/config.js:
// 5 en euros (web en español) y 5 en dólares (web en inglés): primera vela, un día, una semana, un mes y un año.
// Se ejecuta una sola vez desde GitHub > Actions > "Crear enlaces de pago".
// Necesita STRIPE_SECRET_KEY y SITIO (p. ej. https://usuario.github.io/velario).
//
// Vela para siempre (precio a consultar): con ETERNA_IMPORTE (en céntimos, mínimo 4900 / 5900, es decir, 49 € / 59 $),
// ETERNA_MONEDA (eur o usd) y, si se quiere, ETERNA_DISENO (p. ej. f-fina_c-blanco_t-g_d-dorado),
// el script crea solo un enlace de pago para esa vela y lo muestra en el registro. No toca js/config.js.
//
// Confirmación por escrito (arts. 98.7 y 103 m TRLGDCU): cada pago lleva en su descripción el texto de
// confirmación del consentimiento, para que conste en el pago y en el recibo de Stripe. Con FACTURA=1, Stripe
// crea además una factura en PDF por cada pago (0,4 % del importe según Stripe, con tope de 2 $) que se envía
// al cliente con el recibo e incluye la misma confirmación y, como pie, FACTURA_PIE (datos de la sociedad).
import { readFileSync, writeFileSync } from "node:fs";

const clave = process.env.STRIPE_SECRET_KEY;
const sitio = (process.env.SITIO || "").replace(/\/$/, "");
if (!clave || !sitio) { console.error("Faltan STRIPE_SECRET_KEY o SITIO"); process.exit(1); }
const MARCA = "Noctua Velario";
const FACTURA = process.env.FACTURA === "1";
const PIE = (process.env.FACTURA_PIE || "").slice(0, 5000);

// Dos juegos de enlaces: web en español (euros) y web en inglés (en/, dólares).
const JUEGOS = [
  {
    clave: "enlaces", moneda: "eur", pagina: "",
    velas: [
      { tipo: "primera", nombre: "Tu primera vela (un día) · " + MARCA, importe: 100 },
      { tipo: "dia", nombre: "Vela de un día · " + MARCA, importe: 200 },
      { tipo: "semana", nombre: "Vela de una semana · " + MARCA, importe: 500 },
      { tipo: "memorial", nombre: "Vela de un mes · " + MARCA, importe: 900 },
      { tipo: "anual", nombre: "Vela de un año, con recuerdo imprimible · " + MARCA, importe: 2400 }
    ],
    eterna: "Vela para siempre, con recuerdo imprimible · " + MARCA,
    txt: {
      para: "¿Por quién es? (nombre, máx. 40)", mensaje: "Mensaje corto (opcional)",
      muro: "¿Mostrar nombre y mensaje en el altar?", no: "No, vela privada", si: "Sí, que se vean",
      condiciones: "/legal/condiciones.html",
      acepto: (u) => "Acepto las [condiciones](" + u + "), confirmo que soy mayor de 18 años y pido que la vela se encienda ahora; " +
        "por ser contenido digital, pierdo el derecho de desistimiento. Es un gesto simbólico y no garantiza ningún resultado.",
      alPagar: (u) => "Al pagar aceptas las [condiciones](" + u + "), confirmas que eres mayor de 18 años y pides que la vela se encienda ahora; " +
        "por ser contenido digital, pierdes el derecho de desistimiento. Es un gesto simbólico y no garantiza ningún resultado.",
      confirmacion: "Confirmación de tu compra: aceptaste las condiciones, confirmaste ser mayor de 18 años y pediste que la vela se encendiera " +
        "al momento; por ser contenido digital, reconociste que pierdes el derecho de desistimiento (art. 103 m TRLGDCU). " +
        "Es un gesto simbólico y no garantiza ningún resultado. Para cualquier problema, escríbenos al correo de contacto de la web."
    }
  },
  {
    clave: "enlaces_en", moneda: "usd", pagina: "/en",
    velas: [
      { tipo: "primera", nombre: "Your first candle (one day) · " + MARCA, importe: 100 },
      { tipo: "dia", nombre: "One-day candle · " + MARCA, importe: 300 },
      { tipo: "semana", nombre: "One-week candle · " + MARCA, importe: 700 },
      { tipo: "memorial", nombre: "One-month candle · " + MARCA, importe: 1200 },
      { tipo: "anual", nombre: "One-year candle with printable keepsake · " + MARCA, importe: 2900 }
    ],
    eterna: "Forever candle with printable keepsake · " + MARCA,
    txt: {
      para: "Who is the candle for? (name)", mensaje: "Short message (optional)",
      muro: "Show name and message on the altar?", no: "No, keep it private", si: "Yes, show it",
      condiciones: "/en/legal/terms.html",
      acepto: (u) => "I accept the [terms](" + u + "), confirm I am 18 or older and ask for the candle to be lit now; " +
        "as it is digital content, I lose the right of withdrawal. It is a symbolic gesture and guarantees no outcome.",
      alPagar: (u) => "By paying you accept the [terms](" + u + "), confirm you are 18 or older and ask for the candle to be lit now; " +
        "as it is digital content, you lose the right of withdrawal. It is a symbolic gesture and guarantees no outcome.",
      confirmacion: "Confirmation of your purchase: you accepted the terms, confirmed you are 18 or older and asked for the candle to be lit " +
        "right away; as it is digital content, you acknowledged that you lose the right of withdrawal. " +
        "It is a symbolic gesture and guarantees no outcome. If anything is wrong, write to the contact email on the website."
    }
  }
];

async function stripe(ruta, datos) {
  const r = await fetch("https://api.stripe.com/v1/" + ruta, {
    method: "POST",
    headers: { Authorization: "Bearer " + clave, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(datos)
  });
  const j = await r.json();
  if (!r.ok) throw new Error(ruta + ": " + (j.error?.message || r.status));
  return j;
}

// Si la cuenta de Stripe aún no tiene la URL de condiciones (Configuración > Datos de la empresa), Stripe no deja
// exigir la casilla de aceptación. Entonces el aviso va junto al botón de pago; la casilla ya la marca el cliente en la web.
let conCasilla = true;
async function crearEnlace(j, v) {
  const precio = await stripe("prices", { currency: j.moneda, unit_amount: String(v.importe), "product_data[name]": v.nombre });
  const datos = {
    "line_items[0][price]": precio.id,
    "line_items[0][quantity]": "1",
    submit_type: "pay",
    allow_promotion_codes: "true",
    "metadata[tipo]": v.tipo,
    "metadata[idioma]": j.moneda === "usd" ? "en" : "es",
    "custom_fields[0][key]": "para",
    "custom_fields[0][label][type]": "custom",
    "custom_fields[0][label][custom]": j.txt.para,
    "custom_fields[0][type]": "text",
    "custom_fields[0][optional]": "true",
    "custom_fields[0][text][maximum_length]": "40",
    "custom_fields[1][key]": "mensaje",
    "custom_fields[1][label][type]": "custom",
    "custom_fields[1][label][custom]": j.txt.mensaje,
    "custom_fields[1][type]": "text",
    "custom_fields[1][optional]": "true",
    "custom_fields[1][text][maximum_length]": "140",
    "custom_fields[2][key]": "muro",
    "custom_fields[2][label][type]": "custom",
    "custom_fields[2][label][custom]": j.txt.muro,
    "custom_fields[2][type]": "dropdown",
    "custom_fields[2][dropdown][options][0][label]": j.txt.no,
    "custom_fields[2][dropdown][options][0][value]": "no",
    "custom_fields[2][dropdown][options][1][label]": j.txt.si,
    "custom_fields[2][dropdown][options][1][value]": "si",
    "after_completion[type]": "redirect",
    "after_completion[redirect][url]": sitio + j.pagina + "/gracias.html?s={CHECKOUT_SESSION_ID}",
    "payment_intent_data[description]": v.nombre + ". " + j.txt.confirmacion
  };
  if (FACTURA) {
    datos["invoice_creation[enabled]"] = "true";
    datos["invoice_creation[invoice_data][description]"] = j.txt.confirmacion;
    if (PIE) datos["invoice_creation[invoice_data][footer]"] = PIE;
  }
  const casilla = { "consent_collection[terms_of_service]": "required", "custom_text[terms_of_service_acceptance][message]": j.txt.acepto(sitio + j.txt.condiciones) };
  const aviso = { "custom_text[submit][message]": j.txt.alPagar(sitio + j.txt.condiciones) };
  if (conCasilla) {
    try { return (await stripe("payment_links", { ...datos, ...casilla })).url; }
    catch (e) {
      if (!/terms|t[eé]rminos|condiciones/i.test(e.message)) throw e;
      conCasilla = false;
      console.log("Aviso: la cuenta de Stripe no tiene URL de condiciones. Los enlaces se crean con el aviso junto al botón de pago (la casilla se marca en la web).");
    }
  }
  return (await stripe("payment_links", { ...datos, ...aviso })).url;
}

// Modo vela para siempre: un solo enlace con el precio acordado por correo.
if (process.env.ETERNA_IMPORTE) {
  const moneda = (process.env.ETERNA_MONEDA || "eur").toLowerCase(), importe = parseInt(process.env.ETERNA_IMPORTE, 10);
  const j = JUEGOS.find(x => x.moneda === moneda);
  const minimo = moneda === "usd" ? 5900 : 4900;
  if (!j || !(importe >= minimo)) { console.error("ETERNA_MONEDA debe ser eur o usd y ETERNA_IMPORTE al menos " + minimo + " céntimos"); process.exit(1); }
  let url = await crearEnlace(j, { tipo: "eterna", nombre: j.eterna, importe });
  const diseno = process.env.ETERNA_DISENO || "";
  if (/^[a-z0-9_-]{1,190}$/.test(diseno)) url += "?client_reference_id=" + diseno;
  console.log("Enlace para la vela para siempre (" + importe / 100 + " " + moneda + "): " + url);
  process.exit(0);
}

const enlaces = {};
for (const j of JUEGOS) {
  enlaces[j.clave] = {};
  for (const v of j.velas) {
    enlaces[j.clave][v.tipo] = await crearEnlace(j, v);
    console.log(j.moneda + " " + v.tipo + ": " + enlaces[j.clave][v.tipo]);
  }
}

let cfg = readFileSync("js/config.js", "utf8");
// Sustituye cada enlace dentro de su bloque (enlaces: {...} o enlaces_en: {...}).
for (const [clave, lista] of Object.entries(enlaces)) {
  cfg = cfg.replace(new RegExp("(\\b" + clave + ":\\s*\\{)([^}]*)(\\})"), (_, a, cuerpo, c) => {
    for (const [tipo, url] of Object.entries(lista)) cuerpo = cuerpo.replace(new RegExp("(\\b" + tipo + ':\\s*)"[^"]*"'), `$1"${url}"`);
    return a + cuerpo + c;
  });
}
writeFileSync("js/config.js", cfg);
console.log("js/config.js actualizado");
