// Configuración de la web. Es lo único que hay que tocar al publicar.
window.VELARIO = {
  marca: "Noctua Velario",
  // Enlaces de pago de Stripe (Payment Links). Los crea el script scripts/crear-enlaces.mjs
  // (GitHub > Actions > "Crear enlaces de pago"). Mientras estén vacíos, el botón no deja pagar.
  // La vela "para siempre" no tiene enlace fijo: se consulta el precio por correo (ver README).
  enlaces: {
    primera: "https://buy.stripe.com/test_8x228r3rT8Qd7Ny5CggIo08",  // Primera vela (de un día), 1 €. Solo se ofrece si este navegador no ha comprado antes.
    dia: "https://buy.stripe.com/test_6oU4gzfaB8Qd1paggUgIo09",      // Vela de un día, 2 €
    semana: "https://buy.stripe.com/test_fZubJ1geF8Qd0l66GkgIo0a",   // Vela de 7 días, 5 €
    memorial: "https://buy.stripe.com/test_dRm9ATgeFc2pd7S1m0gIo0b"  // Vela de un mes (30 días), 9 €
  },
  // Versión en inglés (en/), en dólares. También los crea scripts/crear-enlaces.mjs.
  enlaces_en: {
    primera: "https://buy.stripe.com/test_eVq00jbYpd6t6Ju8OsgIo0c",  // First candle (one day), $1
    dia: "https://buy.stripe.com/test_bJe7sLgeFfeBfg0d4IgIo0d",      // One-day candle, $3
    semana: "https://buy.stripe.com/test_aFa7sLbYp3vT2te8OsgIo0e",   // 7-day candle, $7
    memorial: "https://buy.stripe.com/test_6oU4gz7I91nLebW5CggIo0f"  // One-month candle, $12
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
