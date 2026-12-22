// Cloudflare Pages: responde a /data/velas.json leyendo Stripe en el momento, así una vela pagada
// sale en el altar de todos en menos de un minuto. En GitHub Pages este archivo no hace nada.
// Necesita el secreto STRIPE_SECRET_KEY (clave restringida, solo lectura de Checkout Sessions).
import { sesionesDeStripe, componer, leerOcultas } from "../../scripts/logica-velas.mjs";

const VIGENCIA = 30000;   // como mucho una consulta a Stripe cada 30 s por servidor
let guardado = null, enCurso = null;

async function archivo(env, url, ruta) {
  const r = await env.ASSETS.fetch(new URL(ruta, url));
  return r.ok ? r.text() : "";
}

async function calcular(env, url) {
  const [publicado, ocultas] = await Promise.all([archivo(env, url, "/data/velas.json"), archivo(env, url, "/data/ocultas.txt")]);
  const previas = publicado ? JSON.parse(publicado).velas || [] : [];
  const velas = await componer(await sesionesDeStripe(env.STRIPE_SECRET_KEY), previas, leerOcultas(ocultas));
  return JSON.stringify({ actualizado: new Date().toISOString(), velas });
}

export async function onRequestGet({ request, env }) {
  const cabeceras = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (guardado && Date.now() - guardado.t < VIGENCIA) return new Response(guardado.json, { headers: cabeceras });
  try {
    if (!env.STRIPE_SECRET_KEY) throw new Error("Falta STRIPE_SECRET_KEY");
    enCurso = enCurso || calcular(env, request.url).finally(() => { enCurso = null; });
    guardado = { t: Date.now(), json: await enCurso };
    return new Response(guardado.json, { headers: cabeceras });
  } catch (e) {
    // Si Stripe falla, se sirve lo último que se sabe: el altar nunca se queda vacío.
    console.error(e.message);
    if (guardado) return new Response(guardado.json, { headers: cabeceras });
    return env.ASSETS.fetch(new URL("/data/velas.json", request.url));
  }
}
