module.exports = {
  serverName: "La Orden del Diablo",

  colors: {
    black: 0x050505,
    darkRed: 0x7a0000,
    bloodRed: 0xb00000,
    gold: 0xd4af37,
    gray: 0x2f3136,
    green: 0x1f8b4c,
  },

  roles: [
    { name: "👑 Don Supremo", color: 0x8b0000, admin: true, assignable: false },
    { name: "🔴 Mesa Roja", color: 0xb00000, admin: false, assignable: false },
    { name: "🩸 Alto Mando", color: 0x7a0000, admin: false, assignable: true },
    { name: "⚔️ Sicario", color: 0x4b0000, admin: false, assignable: true },
    { name: "🕯️ Iniciado", color: 0x2f3136, admin: false, assignable: true },
    { name: "✅ Verificado", color: 0x1f8b4c, admin: false, assignable: true },
    { name: "🚫 Sancionado", color: 0x000000, admin: false, assignable: true },
  ],

  assignableRoles: [
    "🩸 Alto Mando",
    "⚔️ Sicario",
    "🕯️ Iniciado",
    "✅ Verificado",
    "🚫 Sancionado",
  ],

  staffRoles: ["👑 Don Supremo", "🔴 Mesa Roja", "🩸 Alto Mando"],
  highCommandRoles: ["👑 Don Supremo", "🔴 Mesa Roja"],

  ranks: [
    {
      name: "👑 Don Supremo",
      description: "Máxima autoridad. Control total del servidor, rangos, decisiones y estructura.",
    },
    {
      name: "🔴 Mesa Roja",
      description: "Consejo principal. Maneja decisiones internas, sanciones, ascensos y asuntos privados.",
    },
    {
      name: "🩸 Alto Mando",
      description: "Coordina miembros, operaciones, reportes y disciplina general.",
    },
    {
      name: "⚔️ Sicario",
      description: "Miembro activo con experiencia, respeto y participación constante.",
    },
    {
      name: "🕯️ Iniciado",
      description: "Nuevo miembro en observación. Debe ganarse confianza, respeto y rango.",
    },
    {
      name: "✅ Verificado",
      description: "Usuario que ya aceptó reglas y puede entrar al servidor.",
    },
  ],

  rules: [
    "Respeta la jerarquía en todo momento.",
    "No filtres información interna del servidor.",
    "No hagas spam, flood, menciones masivas ni provocaciones innecesarias.",
    "No publiques contenido que rompa las normas de Discord.",
    "Todo problema debe reportarse con evidencia.",
    "No muevas miembros a canales privados sin autorización.",
    "No uses canales de mando si no perteneces a ese rango.",
    "Los ascensos se ganan por actividad, respeto, lealtad y disciplina.",
    "Las sanciones serán decididas por Alto Mando, Mesa Roja o Don Supremo.",
    "Al verificarte aceptas las reglas y el funcionamiento interno del servidor.",
  ],

   radioCodes: [
    { code: "Clave 1", meaning: "Reunión" },
    { code: "Clave 2", meaning: "Silencio" },
    { code: "Clave 3", meaning: "Movimiento" },
    { code: "Clave 4", meaning: "Apoyo" },
    { code: "Clave 5", meaning: "Retirada" },
    { code: "Clave 6", meaning: "Zona caliente" },
    { code: "Clave 7", meaning: "Esperar orden" },
    { code: "Clave 8", meaning: "Cambio de canal" },
  ],

  channels: {
    announcements: "📢・anuncios",
    logs: "📜・logs",
    joinLeave: "🚪・entradas-salidas",
    tickets: "🎫・tickets",
    sanctions: "⚖️・sanciones",
    verification: "✅・verificacion",
  },

  ticketPanel: {
    title: "🎫 Panel de Tickets",
    description:
      "Presiona el botón para abrir un ticket privado con el staff. Úsalo para dudas, reportes o asuntos internos.",
  },
};