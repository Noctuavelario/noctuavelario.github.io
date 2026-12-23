// Lee de Stripe los pagos completados y genera data/velas.json.
// Lo ejecuta la GitHub Action cada 10 minutos (en la práctica, GitHub la retrasa y corre más o menos una vez por hora). Necesita STRIPE_SECRET_KEY
// (mejor una clave restringida con solo lectura de Checkout Sessions).
// Uso local de prueba: node scripts/sincronizar.mjs --prueba fichero-sesiones.json
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { sesionesDeStripe, componer, leerOcultas } from "./logica-velas.mjs";

const SALIDA = "data/velas.json";

async function main() {
  const ocultas = leerOcultas(existsSync("data/ocultas.txt") ? readFileSync("data/ocultas.txt", "utf8") : "");
  const i = process.argv.indexOf("--prueba");
  const sesiones = i > 0
    ? JSON.parse(readFileSync(process.argv[i + 1], "utf8"))
    : await sesionesDeStripe(process.env.STRIPE_SECRET_KEY || (() => { throw new Error("Falta STRIPE_SECRET_KEY"); })());
  const ahora = Date.now();
  const previas = existsSync(SALIDA) ? (JSON.parse(readFileSync(SALIDA, "utf8")).velas || []) : [];
  const velas = await componer(sesiones, previas, ocultas, ahora);
  const nuevo = JSON.stringify({ velas }, null, 1);
  const viejo = existsSync(SALIDA) ? JSON.stringify({ velas: JSON.parse(readFileSync(SALIDA, "utf8")).velas || [] }, null, 1) : "";
  if (nuevo === viejo) { console.log("Sin cambios (" + velas.length + " velas)"); return; }
  writeFileSync(SALIDA, JSON.stringify({ actualizado: new Date(ahora).toISOString(), velas }, null, 1) + "\n");
  console.log("Actualizado: " + velas.length + " velas");
}

if (import.meta.url === "file://" + process.argv[1]) main().catch(e => { console.error(e.message); process.exit(1); });
