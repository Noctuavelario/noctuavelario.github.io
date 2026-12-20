// Configuración de la web. Es lo único que hay que tocar al publicar.
window.VELARIO = {
  marca: "Noctua Velario",
  // Enlaces de pago de Stripe (Payment Links). Los crea el script scripts/crear-enlaces.mjs
  // (GitHub > Actions > "Crear enlaces de pago"). Mientras estén vacíos, el botón no deja pagar.
  // La vela "para siempre" no tiene enlace fijo: se consulta el precio por correo (ver README).
  enlaces: {
    primera: "",  // Primera vela (de un día), 1 €. Solo se ofrece si este navegador no ha comprado antes.
    dia: "",      // Vela de un día, 2 €
    semana: "",   // Vela de 7 días, 5 €
    memorial: ""  // Vela de un mes (30 días), 9 €
  },
  // Versión en inglés (en/), en dólares. También los crea scripts/crear-enlaces.mjs.
  enlaces_en: {
    primera: "",  // First candle (one day), $1
    dia: "",      // One-day candle, $3
    semana: "",   // 7-day candle, $7
    memorial: ""  // One-month candle, $12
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
