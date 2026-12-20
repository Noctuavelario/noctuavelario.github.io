// Configuración de la web. Es lo único que hay que tocar al publicar.
window.VELARIO = {
  marca: "Noctua Velario",
  // Enlaces de pago de Stripe (Payment Links). Los crea el script scripts/crear-enlaces.mjs
  // (GitHub > Actions > "Crear enlaces de pago"). Mientras estén vacíos, el botón no deja pagar.
  // La vela "para siempre" no tiene enlace fijo: se consulta el precio por correo (ver README).
  enlaces: {
    primera: "https://buy.stripe.com/test_bJe5kDbYp8Qdd7Se8MgIo00",  // Primera vela (de un día), 1 €. Solo se ofrece si este navegador no ha comprado antes.
    dia: "https://buy.stripe.com/test_6oU6oH5A1feBd7S4ycgIo01",      // Vela de un día, 2 €
    semana: "https://buy.stripe.com/test_4gMbJ1bYpfeB0l61m0gIo02",   // Vela de 7 días, 5 €
    memorial: "https://buy.stripe.com/test_9B6eVd4vX8Qd7Ny3u8gIo03"  // Vela de un mes (30 días), 9 €
  },
  // Versión en inglés (en/), en dólares. También los crea scripts/crear-enlaces.mjs.
  enlaces_en: {
    primera: "https://buy.stripe.com/test_00waEX8Md0jH2teggUgIo04",  // First candle (one day), $1
    dia: "https://buy.stripe.com/test_eVqbJ17I9d6t1pa1m0gIo05",      // One-day candle, $3
    semana: "https://buy.stripe.com/test_9B67sLd2t0jH9VGggUgIo06",   // 7-day candle, $7
    memorial: "https://buy.stripe.com/test_aFaeVdbYpc2pd7Sc0EgIo07"  // One-month candle, $12
  },
  contacto: "" // correo de contacto que aparecerá en la web (lo pone Eli)
};

// Tipos de vela. "importe" en céntimos: el script de sincronización usa la misma tabla.
window.VELARIO_TIPOS = {
  dia:      { nombre: "Un día",       precio: "2 €", horas: 24,     importe: 200 },
  semana:   { nombre: "Una semana",   precio: "5 €", horas: 168,    importe: 500 },
  memorial: { nombre: "Un mes",       precio: "9 €", horas: 720,    importe: 900 },
  eterna:   { nombre: "Para siempre", precio: "Consultar precio", horas: 876000, importe: 1500 }
};
window.VELARIO_PRIMERA = { precio: "1 €", importe: 100 };
