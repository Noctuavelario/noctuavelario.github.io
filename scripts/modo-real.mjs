// Ayuda para pasar a cobro real. No se conecta a Stripe ni necesita claves.
//
//   node scripts/modo-real.mjs rellenar datos.json   Escribe los datos de la sociedad en los textos legales (es y en) y el correo en js/config.js.
//   node scripts/modo-real.mjs comprobar             Dice qué falta para poder cobrar. Termina con error si falta algo.
//
// datos.json (estos datos se publican en el aviso legal, no son secretos):
// {
//   "razon_social": "EJEMPLO, S.L.", "nif": "B12345674", "domicilio": "Calle Mayor 1, 28001 Madrid",
//   "registro_provincia": "Madrid", "registro_datos": "tomo 1, folio 2, hoja M-3",
//   "registro_datos_en": "volume 1, folio 2, sheet M-3", "correo": "hola@ejemplo.es", "fecha": "2027-01-15"
// }
import { readFileSync, writeFileSync } from "node:fs";

const LEGALES = {
  es: ["legal/aviso-legal.html", "legal/condiciones.html", "legal/privacidad.html"],
  en: ["en/legal/legal-notice.html", "en/legal/terms.html", "en/legal/privacy.html"]
};
const CONFIG = "js/config.js";
const PAGINAS = ["index.html", "vela.html", "gracias.html", "aliados.html", "en/index.html", "en/vela.html", "en/gracias.html"];
const HUECO = /\[[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ,]{2,}\]/g;
const leer = (f) => readFileSync(f, "utf8");
const html = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// NIF de sociedad (antiguo CIF): letra, 7 cifras y un control que se calcula con ellas.
function nifSociedadValido(nif) {
  const m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(nif);
  if (!m) return false;
  let suma = 0;
  [...m[2]].forEach((c, i) => {
    const n = Number(c) * (i % 2 === 0 ? 2 : 1);
    suma += Math.floor(n / 10) + (n % 10);
  });
  const control = (10 - (suma % 10)) % 10;
  return m[3] === String(control) || m[3] === "JABCDEFGHI"[control];
}

function rellenar(ruta) {
  const d = JSON.parse(leer(ruta));
  const errores = [];
  for (const k of ["razon_social", "nif", "domicilio", "registro_provincia", "registro_datos", "registro_datos_en", "correo", "fecha"]) {
    if (typeof d[k] !== "string" || !d[k].trim()) errores.push("Falta «" + k + "»");
    else d[k] = d[k].trim();
  }
  if (!errores.length) {
    d.nif = d.nif.toUpperCase().replace(/[\s.-]/g, "");
    if (!nifSociedadValido(d.nif)) errores.push("El NIF " + d.nif + " no es un NIF de sociedad válido: revisa las cifras");
    if (!/^[^\s@"'<>\\]+@[^\s@"'<>\\]+\.[^\s@"'<>\\]+$/.test(d.correo)) errores.push("El correo no parece válido");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha) || isNaN(Date.parse(d.fecha))) errores.push("La fecha debe ser AAAA-MM-DD");
  }
  if (errores.length) { console.error(errores.join("\n") + "\nNo se ha cambiado nada."); process.exit(1); }

  const fecha = (idioma) => new Date(d.fecha + "T12:00:00Z").toLocaleDateString(idioma, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const valores = {
    es: {
      "RAZÓN SOCIAL": d.razon_social, "NIF": d.nif, "DIRECCIÓN POSTAL COMPLETA": d.domicilio, "PROVINCIA": d.registro_provincia,
      "TOMO, FOLIO, HOJA": d.registro_datos, "CORREO DE CONTACTO": d.correo, "FECHA DE PUBLICACIÓN": fecha("es-ES")
    },
    en: {
      "COMPANY NAME": d.razon_social, "NIF": d.nif, "FULL POSTAL ADDRESS": d.domicilio, "PROVINCE": d.registro_provincia,
      "VOLUME, FOLIO, SHEET": d.registro_datos_en, "CONTACT EMAIL": d.correo, "PUBLICATION DATE": fecha("en-GB")
    }
  };
  for (const [idioma, archivos] of Object.entries(LEGALES)) {
    for (const f of archivos) {
      const antes = leer(f);
      const despues = antes.replace(HUECO, (h) => {
        const v = valores[idioma][h.slice(1, -1)];
        return v === undefined ? h : html(v);
      });
      writeFileSync(f, despues);
      console.log(f + ": " + ((antes.match(HUECO) || []).length - (despues.match(HUECO) || []).length) + " huecos rellenados");
    }
  }
  writeFileSync(CONFIG, leer(CONFIG).replace(/(\n\s*contacto:\s*)"[^"]*"/, (_, a) => a + JSON.stringify(d.correo)));
  console.log(CONFIG + ": correo de contacto puesto");
}

function comprobar() {
  const puntos = [];
  const punto = (bien, texto, arreglo) => puntos.push({ bien, texto, arreglo });

  const conHuecos = [...LEGALES.es, ...LEGALES.en].filter((f) => HUECO.test((HUECO.lastIndex = 0, leer(f))));
  punto(!conHuecos.length, "Textos legales con los datos de la sociedad", "faltan datos en " + conHuecos.join(", "));

  const cfg = leer(CONFIG);
  punto(/\n\s*contacto:\s*"[^"@]+@[^"]+"/.test(cfg), "Correo de contacto en la web", "«contacto» está vacío en " + CONFIG);

  const enlaces = cfg.match(/https:\/\/buy\.stripe\.com\/[^"]+/g) || [];
  const prueba = enlaces.filter((u) => u.includes("/test_"));
  punto(enlaces.length === 10 && !prueba.length, "10 enlaces de pago en modo real",
    "hay " + enlaces.length + " enlaces y " + prueba.length + " son de prueba: Actions > Crear enlaces de pago con la clave rk_live_");

  const enGithub = [...PAGINAS, ...LEGALES.es, ...LEGALES.en].filter((f) => /[a-z0-9-]+\.github\.io/i.test(leer(f)));
  punto(!enGithub.length, "Ninguna página apunta a github.io (GitHub Pages no admite negocios)", "cambiar la dirección en " + enGithub.join(", "));

  const alojamiento = [LEGALES.es[2], LEGALES.en[2]].filter((f) => /GitHub/i.test(leer(f)));
  punto(!alojamiento.length, "La política de privacidad ya no nombra a GitHub como alojamiento", "revisar " + alojamiento.join(", "));

  for (const p of puntos) console.log((p.bien ? "BIEN   " : "FALTA  ") + p.texto + (p.bien ? "" : ": " + p.arreglo));
  console.log("\nEsto no lo puede ver el script: cuenta de Stripe activada con IBAN, recibos por correo activados, alta de la actividad en Hacienda y una compra real de prueba con su reembolso.");
  if (puntos.some((p) => !p.bien)) process.exitCode = 1;
}

const [orden, ruta] = process.argv.slice(2);
if (orden === "rellenar" && ruta) rellenar(ruta);
else if (orden === "comprobar") comprobar();
else { console.error("Uso: node scripts/modo-real.mjs rellenar datos.json | comprobar"); process.exitCode = 1; }
