// English texts for the /en/ version. Loaded after ../js/config.js and before ../js/velas.js.
window.VELARIO_TXT = {
  base: "../", locale: "en-US", enlaces: "enlaces_en",
  consumida: "burned out", dias: n => n + " days left", horas: n => n + " h left", minutos: n => n + " min left",
  siempre: "Forever", por: n => "For " + n, recuerdo: n => "In memory of " + n, sinNombre: "A lit candle", tuya: "Your candle",
  contador: n => n === 0 ? "No candles are burning right now. Yours can be the first." :
    (n === 1 ? "1 candle burning right now." : n + " candles burning right now.") + " Tap one to see who it burns for.",
  pronto: "Coming soon", llegando: "Its name and message will appear as soon as the payment is confirmed.", comillas: m => "\u201C" + m + "\u201D", tocaOtraVez: "Tap again to open its page",
  encender: p => "Light it for " + p, consultar: "Ask for price",
  asuntoEterna: "I would like a forever candle",
  cuerpoEterna: d => "Hello. I would like to light a forever candle.\n\nChosen design: " + d + "\n\nWhat would the price be?\n",
  ejemplo: { para: "Grace", mensaje: "Thank you for every Sunday in your kitchen. We love you, Grandma." },
  portada: {
    formas: { pilar: "Wax pillar", vaso: "In a glass", fina: "Taper with holder" },
    tams: { p: "Small", m: "Medium", g: "Large" },
    adornos: { no: "No detail", lazo: "Ribbon", dorado: "Gold band", ramita: "Sprig", nombre: "Engraved name" },
    colores: { marfil: "Ivory", blanco: "White", rojo: "Red", burdeos: "Burgundy", rosa: "Pink", lavanda: "Lavender",
      azul: "Night blue", celeste: "Sky blue", salvia: "Sage green", miel: "Honey", negro: "Black" },
    color: c => "Color: " + c, ejemplo: "Grace",
    primera: p => "Your first one-day candle costs " + p + ".",
    sinResultados: "No candle with that name is burning right now.",
    tuyaSigue: "Your candle is still burning", ver: "see it",
    sinEnlace: "You can\u2019t light it just yet. Save this page and come back in a few days.", abrimos: "Opening very soon", disena: "Design my candle", marca: "Tick the box above to continue."
  },
  vela: {
    noAparece: "This candle does not appear yet",
    noAparece2: "If it was just lit, it may take a little while to show. If its time is over, it has burned out.",
    encendida: f => "lit on " + f, copiado: "Copied", heEncendido: "I lit a candle. ",
    recuerdoFecha: f => "Candle lit on " + f, enRecuerdo: "In memory", pieAnual: "Noctua Velario · a candle lit for a whole year"
  },
  gracias: {
    sinPago: "We could not find the payment. If you have paid, write to us and we will check.", copiado: "Copied",
    sinPagoTitulo: "This is how your candle will look", sinPagoBoton: "Light this candle",
    ya: "Your candle is now on the altar.", wa: u => "I lit a candle for you: " + u
  },
  ayuda: { copiar: "Copy", copiado: "Copied", noCopiado: "Could not copy", enviar: "Send on WhatsApp", compartir: "Send" },
  compartir: {
    comillas: m => "\u201C" + m + "\u201D", texto: "I lit a candle: ", descargada: "Image downloaded", porTi: "I lit a candle for you"
  }
};
window.VELARIO_TIPOS = {
  dia:      { nombre: "One day",   precio: "$3",  horas: 24,     importe: 300 },
  semana:   { nombre: "One week",  precio: "$7",  horas: 168,    importe: 700 },
  memorial: { nombre: "One month", precio: "$12", horas: 720,    importe: 1200 },
  anual:    { nombre: "One year",  precio: "$29", horas: 8760,   importe: 2900 },
  eterna:   { nombre: "Forever",   precio: "Ask for price", horas: 876000, importe: 5900 }
};
window.VELARIO_PRIMERA = { precio: "$1", importe: 100 };
