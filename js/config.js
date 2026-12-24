// Configuración de la web. Es lo único que hay que tocar al publicar.
window.VELARIO = {
  marca: "Noctua Velario",
  // Enlaces de pago de Stripe (Payment Links). Los crea el script scripts/crear-enlaces.mjs
  // (GitHub > Actions > "Crear enlaces de pago"). Mientras estén vacíos, el botón no deja pagar.
  // La vela "para siempre" no tiene enlace fijo: se consulta el precio por correo (ver README).
  enlaces: {
    primera: "https://buy.stripe.com/test_6oUfZh4vXd6td7Se8MgIo0g",  // Primera vela (de un día), 1 €. Solo se ofrece si este navegador no ha comprado antes.
    dia: "https://buy.stripe.com/test_fZucN58Md0jH2ted4IgIo0h",      // Vela de un día, 2 €
    semana: "https://buy.stripe.com/test_8x23cvfaBaYlc3O4ycgIo0i",   // Vela de 7 días, 5 €
    memorial: "https://buy.stripe.com/test_00w3cv2nP6I5fg0e8MgIo0j", // Vela de un mes (30 días), 9 €
    anual: ""                                                         // Vela de un año, 24 €. Vacío = la opción no se enseña.
  },
  // Versión en inglés (en/), en dólares. También los crea scripts/crear-enlaces.mjs.
  enlaces_en: {
    primera: "https://buy.stripe.com/test_fZu8wP7I98Qd2te8OsgIo0k",  // First candle (one day), $1
    dia: "https://buy.stripe.com/test_cNi00j7I9feB3xi7KogIo0l",      // One-day candle, $3
    semana: "https://buy.stripe.com/test_9B6cN5aUl7M92ted4IgIo0m",   // 7-day candle, $7
    memorial: "https://buy.stripe.com/test_7sY3cvfaB8Qd0l69SwgIo0n", // One-month candle, $12
    anual: ""                                                         // One-year candle, $29. Empty = not shown.
  },
  contacto: "" // correo de contacto que aparecerá en la web (lo pone Eli)
};

// Tipos de vela. "importe" en céntimos: el script de sincronización usa la misma tabla.
window.VELARIO_TIPOS = {
  dia:      { nombre: "Un día",       precio: "2 €", horas: 24,     importe: 200 },
  semana:   { nombre: "Una semana",   precio: "5 €", horas: 168,    importe: 500 },
  memorial: { nombre: "Un mes",       precio: "9 €", horas: 720,    importe: 900 },
  anual:    { nombre: "Un año",       precio: "24 €", horas: 8760,  importe: 2400 },
  eterna:   { nombre: "Para siempre", precio: "Consultar precio", horas: 876000, importe: 4900 }
};
window.VELARIO_PRIMERA = { precio: "1 €", importe: 100 };
