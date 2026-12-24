# Noctua Velario: cómo ponerlo en marcha

Noctua Velario es una web estática con un altar de velas en vivo. Los pagos los cobra Stripe y una tarea automática de GitHub lee los pagos nuevos (en la práctica, más o menos cada hora) y enciende las velas en el altar. No hay servidor ni coste mensual.

**Tiempo total: unos 30 minutos.** Todo en modo prueba: no se cobra nada real hasta el paso 6.

## 1. Stripe en modo prueba (10 min)

1. Crea la cuenta en [dashboard.stripe.com/register](https://dashboard.stripe.com/register). No hace falta poner datos bancarios para el modo prueba.
2. Arriba, activa **Modo de prueba** (Test mode).
3. Ve a **Configuración > Detalles públicos de la empresa** y en «Condiciones del servicio» pon:
   `https://noctuavelario.github.io/legal/condiciones.html`
   Si en modo prueba no aparece (pide «activar productos»), sáltalo: los enlaces se crean igual, con el aviso de las condiciones junto al botón de pago, y el cliente marca la casilla de aceptación en la web antes de pagar. Cuando actives la cuenta real, pon la URL y vuelve a crear los enlaces para que Stripe muestre también su casilla.
4. Ve a **Desarrolladores > Claves de API > Crear clave restringida**. Nómbrala `noctua-velario` y dale estos permisos:
   - Products: escritura
   - Prices: escritura
   - Payment Links: escritura
   - Checkout Sessions: lectura
   Copia la clave (empieza por `rk_test_`). **No la pegues en ningún chat**, solo en GitHub (paso 2.4).
5. En **Configuración > Correos electrónicos de clientes**, activa «Pagos correctos» para que el cliente reciba su recibo.

## 2. Subir la web a GitHub (10 min)

1. Crea un repositorio **público** llamado `noctuavelario.github.io` (en la organización de GitHub «Noctuavelario») en tu cuenta de GitHub. (GitHub Pages gratis exige que sea público. Ningún dato privado de los clientes se guarda en el repositorio: solo las velas que su dueño ha querido mostrar).
2. Sube todo el contenido de esta carpeta, incluida la carpeta oculta `.github`. Si Claude tiene acceso a tu GitHub, lo puede subir por ti.
3. **Settings > Pages**: en «Source» elige «Deploy from a branch», rama `main`, carpeta `/ (root)`. En un par de minutos la web estará en `https://noctuavelario.github.io`.
4. **Settings > Secrets and variables > Actions > New repository secret**: nombre `STRIPE_SECRET_KEY`, valor la clave `rk_test_...`.
5. **Settings > Actions > General > Workflow permissions**: marca «Read and write permissions».

## 3. Crear los enlaces de pago (2 min)

1. Pestaña **Actions > Crear enlaces de pago > Run workflow**.
2. Escribe la dirección de la web (`https://noctuavelario.github.io`) y pulsa Run.
3. Al terminar, el botón «Encender» del diseñador ya lleva a Stripe: primera vela 1 €, un día 2 €, una semana 5 €, un mes 9 € y un año 24 €. También se crean los 5 de la versión en inglés (`en/`: 1, 3, 7, 12 y 29 $). La vela de un año no se enseña en la web hasta que existe su enlace. La vela para siempre no tiene enlace fijo: ver «Vela para siempre» más abajo.

## 4. Probar una compra (3 min)

Mientras los enlaces de pago sean de prueba (`test_`), la web dice «Abrimos muy pronto» y nadie puede llegar al pago. El aviso se quita solo al crear los enlaces reales.

1. Abre la web **añadiendo `?prueba=1` al final de la dirección** (`https://noctuavelario.github.io/?prueba=1`; vale para esa pestaña), diseña una vela en «Cuánto tiempo arderá» y pulsa «Encender». La primera vez cobra 1 €; después, la tarifa normal.
2. Paga con la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
3. Te lleva a la página de gracias. Tú ves la vela al momento; para los demás aparece con su nombre cuando corre la sincronización, más o menos cada hora. (Puedes forzarlo en **Actions > Sincronizar velas > Run workflow**).

## 5. Rellenar los datos legales

En `legal/aviso-legal.html`, `legal/condiciones.html` y `legal/privacidad.html` sustituye `[NOMBRE Y APELLIDOS]`, `[NIF]`, `[DIRECCIÓN…]`, `[CORREO DE CONTACTO]` y `[FECHA DE PUBLICACIÓN]`. La ley (LSSI, art. 10) obliga a mostrar estos datos del titular. Pon también el correo en `js/config.js`.

## 5b. Mudar la web a Cloudflare Pages (antes de cobrar de verdad, 10 min, gratis)

GitHub Pages [no permite usarlo para un negocio o una tienda en línea](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Cloudflare Pages lee este mismo repositorio, y además cada vela aparece en el altar de todos en menos de un minuto (`functions/data/velas.json.js` consulta Stripe en el momento).

1. Crea una cuenta gratis en [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). No hace falta tarjeta.
2. **Workers & Pages > Create > Pages > Connect to Git** y elige el repositorio `noctuavelario.github.io`.
3. Nombre del proyecto: `noctua-velario` (la dirección será `https://noctua-velario.pages.dev` si está libre). Sin «build command»; en «output directory», `/`.
4. En **Settings > Variables and Secrets** añade el secreto `STRIPE_SECRET_KEY` con una clave restringida de Stripe que solo tenga lectura de Checkout Sessions. No la pegues en ningún chat. Vuelve a desplegar.
5. Avisa a Claude de la dirección nueva: cambia los enlaces de la web, la política de privacidad (Cloudflare en lugar de GitHub como alojamiento) y se vuelven a crear los enlaces de pago con esa dirección.

La tarea de GitHub sigue como copia de seguridad: si Stripe no responde, la web enseña su última lista.

## 6. Pasar a cobro real (cuando decidas)

1. En Stripe, desactiva el modo de prueba y completa la activación de la cuenta: identidad y **la cuenta bancaria (IBAN) donde quieres recibir el dinero**. Se hace solo en la web oficial de Stripe.
2. Crea otra clave restringida igual, pero en modo real (`rk_live_...`), y cámbiala en el secreto `STRIPE_SECRET_KEY` de GitHub.
3. Repite el paso 3 para crear los enlaces reales.
4. Antes de este paso, repasa con Claude el alta en Hacienda.

## Velas regaladas (aliados y sorteos)

Los enlaces de pago admiten códigos de descuento. En Stripe: **Productos > Cupones > Nuevo**, con un 100 % de descuento, y crea un código de promoción (por ejemplo `TANATORIO-PEREZ`). Quien lo use enciende la vela gratis y aparece en el altar igual que las demás.

## Vela para siempre (precio a consultar)

1. El cliente pulsa «Consultar precio» y te llega un correo con el diseño elegido (por ejemplo `f-fina_c-blanco_t-g_d-dorado`).
2. Le respondes con el precio (mínimo 49 € o 59 $).
3. **Actions > Crear enlaces de pago > Run workflow** con la dirección de la web, `eterna_importe` en céntimos (3000 = 30 €), `eterna_moneda` (eur o usd) y `eterna_diseno` con el diseño del correo.
4. En el registro de la tarea aparece el enlace de pago. Se lo envías al cliente. Al pagar, su vela aparece en «Las que nunca se apagan».

## Versión en inglés

Está en `en/` (`https://noctuavelario.github.io/en/`), con precios en dólares y textos legales en inglés (`en/legal/`). Comparte el altar con la versión española. Rellena también allí los datos de `[FULL NAME]`, `[NIF]`, `[ADDRESS]`, `[CONTACT EMAIL]` y `[PUBLICATION DATE]`. Stripe cobra una comisión algo mayor por tarjetas de fuera de Europa y por cambio de moneda.

## Mantenimiento

- **Ocultar una vela**: añade su id (lo que va después de `vela.html?id=`) en `data/ocultas.txt`. Desaparece en la siguiente sincronización.
- Los nombres y mensajes ofensivos y los enlaces se filtran automáticamente.
- GitHub pausa las tareas programadas de repositorios sin actividad durante 60 días. Si pasa, vuelve a activarla en Actions.

## Archivos

| Archivo | Para qué |
| --- | --- |
| `index.html` | Portada: altar, buscador, diseñador de la vela y preguntas |
| `gracias.html` | Página tras pagar, con enlace para compartir |
| `vela.html` | Página de cada vela |
| `legal/` | Aviso legal, condiciones, privacidad |
| `en/` | Versión en inglés (portada, vela, gracias, legal) |
| `js/config.js` | Enlaces de pago y correo de contacto |
| `js/dibujo.js` | Dibujo de las velas (formas, colores, adornos, llama) |
| `js/escena.js` | Altar de cristal, cielo animado y primer plano de una vela |
| `js/velas.js` | Datos de las velas, enlaces de pago con el diseño, velas propias |
| `js/portada.js`, `js/pagina-*.js` | Lógica de cada página |
| `fonts/` | Tipografías alojadas en la propia web (sin llamadas a Google) |
| `scripts/logica-velas.mjs` | Convierte pagos de Stripe en velas (lo usan la tarea de GitHub y Cloudflare) |
| `functions/data/velas.json.js` | Lista de velas al momento, solo en Cloudflare Pages |
| `scripts/sincronizar.mjs` | Lee los pagos de Stripe y genera `data/velas.json` |
| `scripts/crear-enlaces.mjs` | Crea productos y enlaces de pago en Stripe |
| `.github/workflows/` | Tareas automáticas de GitHub |

## Aliados (enlaces con código)

Añade `?a=codigo` a la dirección de la web (`noctuavelario.github.io/?a=tanatorio-perez`). La web guarda el código 30 días y lo envía a Stripe dentro de `client_reference_id`, al final del diseño: `f-pilar_c-burdeos_t-g_d-nombre_a-tanatorio-perez` (forma, color, tamaño, adorno y aliado). Se ve en el detalle de cada pago; para contar las ventas de un aliado, busca en Stripe los pagos cuyo `client_reference_id` termina en `_a-tanatorio-perez`. Página para enseñar a los aliados: `aliados.html`. Vela de ejemplo: `vela.html?id=ejemplo` (no sale en el altar).

## Páginas de ayuda (`ayuda/`)

Cuatro páginas con mensajes para copiar e ideas (duelo, aniversario, exámenes y quien vive lejos) y una portada que las reúne, para que lleguen visitas gratis desde Google y Pinterest. Cada mensaje es un `<li>` dentro de `<ul class="frases">`; los botones de copiar y WhatsApp los pone `js/pagina-ayuda.js`. Al añadir una página, ponla también en `ayuda/index.html` y en `sitemap.xml`. Si cambia la dirección de la web (Cloudflare), hay que cambiarla en `sitemap.xml`, `robots.txt` y las etiquetas `canonical`, `hreflang` y `og:` de `ayuda/` y `en/help/`.

En inglés están en `en/help/`: las mismas cuatro. Los textos de los botones van en `ayuda`, dentro de `en/js/textos-en.js`; en el móvil, «Send» abre el menú de compartir del teléfono.
