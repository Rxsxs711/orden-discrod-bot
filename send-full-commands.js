require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

function findChannel(guild, name) {
  return guild.channels.cache.find((channel) => channel.name === name);
}

async function clearAndSend(channel, embeds) {
  if (!channel || !channel.isTextBased()) {
    console.log("No encontré el canal o no es de texto.");
    return;
  }

  const messages = await channel.messages.fetch({ limit: 20 }).catch(() => null);

  if (messages && messages.size > 0) {
    await channel.bulkDelete(messages, true).catch(() => {});
  }

  for (const embed of embeds) {
    await channel.send({ embeds: [embed] });
  }
}

function mainPanelEmbed() {
  return new EmbedBuilder()
    .setTitle("📟 PANEL DE COMANDOS | LA ORDEN DEL DIABLO")
    .setDescription(
      [
        "**Panel exclusivo para administración interna del servidor.**",
        "",
        "Aquí se encuentran todos los comandos activos del bot y su uso dentro de la organización.",
        "",
        "**Acceso recomendado:**",
        "👑 Don Supremo",
        "🔴 Mesa Roja",
        "🩸 Alto Mando",
        "",
        "**Regla principal:**",
        "Todo comando debe usarse con criterio, evidencia y autorización. El abuso de comandos puede terminar en sanción o degradación.",
      ].join("\n")
    )
    .setColor(0x4a3224)
    .setFooter({ text: "La Orden del Diablo | Panel de administración" });
}

function memberManagementEmbed() {
  return new EmbedBuilder()
    .setTitle("👤 COMANDOS DE MIEMBROS Y RANGOS")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/verificar       | Verifica manualmente a un usuario.",
        "/rango           | Asigna o quita rangos permitidos.",
        "/ascender        | Registra y aplica un ascenso.",
        "/degradar        | Registra y aplica una degradación.",
        "/userinfo        | Muestra información de un usuario.",
        "/registrar-id    | Registra ID, nombre IC y rango.",
        "/expediente      | Agrega observación al expediente.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/verificar usuario:@persona",
        "/rango usuario:@persona rol:⚔️ Sicario accion:Asignar",
        "/ascender usuario:@persona rango:La Sombra motivo:Buen desempeño",
        "/degradar usuario:@persona rango:🕯️ Iniciado motivo:Baja actividad",
        "/userinfo usuario:@persona",
        "/registrar-id usuario:@persona nombre_ic:Nombre Apellido rango:Iniciado",
        "/expediente usuario:@persona observacion:Queda en observación por actividad.",
        "```",
      ].join("\n")
    )
    .setColor(0x6b4d37)
    .setFooter({ text: "Rangos, expedientes y control de miembros." });
}

function moderationEmbed() {
  return new EmbedBuilder()
    .setTitle("⚖️ COMANDOS DE MODERACIÓN Y SANCIONES")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/sancion         | Registra una sanción interna.",
        "/warn            | Advierte a un usuario.",
        "/warnings        | Muestra advertencias de un usuario.",
        "/clear-warns     | Limpia advertencias de un usuario.",
        "/blacklist       | Registra usuario en lista negra.",
        "/limpiar         | Borra mensajes del canal actual.",
        "/lock            | Bloquea el canal para miembros.",
        "/unlock          | Desbloquea el canal.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/sancion usuario:@persona motivo:Falta de respeto",
        "/warn usuario:@persona motivo:Interrumpió reunión privada",
        "/warnings usuario:@persona",
        "/clear-warns usuario:@persona",
        "/blacklist usuario:@persona motivo:Filtración puede_volver:No",
        "/limpiar cantidad:25",
        "/lock",
        "/unlock",
        "```",
      ].join("\n")
    )
    .setColor(0x4a3224)
    .setFooter({ text: "Control disciplinario y seguridad interna." });
}

function ticketsEmbed() {
  return new EmbedBuilder()
    .setTitle("🎫 COMANDOS DE TICKETS")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/ticket          | Crea un ticket privado.",
        "/panel-ticket    | Publica el panel de tickets.",
        "/cerrar-ticket   | Cierra el ticket actual.",
        "/add-ticket      | Agrega usuario al ticket actual.",
        "/remove-ticket   | Quita usuario del ticket actual.",
        "/rename-ticket   | Renombra el ticket actual.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/ticket",
        "/panel-ticket",
        "/cerrar-ticket",
        "/add-ticket usuario:@persona",
        "/remove-ticket usuario:@persona",
        "/rename-ticket nombre:reporte-interno",
        "```",
      ].join("\n")
    )
    .setColor(0x6b4d37)
    .setFooter({ text: "Soporte, reportes y atención privada." });
}

function communicationEmbed() {
  return new EmbedBuilder()
    .setTitle("📢 COMANDOS DE COMUNICACIÓN")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/anunciar        | Envía anuncio oficial al canal de anuncios.",
        "/decir           | Hace que el bot mande un mensaje simple.",
        "/embed           | Crea un mensaje elegante en embed.",
        "/claves-radio    | Publica tabla de claves de radio.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/anunciar mensaje:Reunión general hoy a las 9 PM.",
        "/decir mensaje:Recuerden revisar el reglamento.",
        "/embed titulo:Aviso mensaje:Se revisarán ascensos esta semana.",
        "/claves-radio",
        "```",
      ].join("\n")
    )
    .setColor(0x4a3224)
    .setFooter({ text: "Anuncios, mensajes y comunicación oficial." });
}

function panelsEmbed() {
  return new EmbedBuilder()
    .setTitle("📌 COMANDOS DE PANELES")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/panel-reglas    | Publica el panel de reglas.",
        "/panel-rangos    | Publica el panel de rangos.",
        "/panel-manual    | Publica el panel del manual.",
        "/panel-radio     | Publica el panel de radio.",
        "/panel-ticket    | Publica el panel de tickets.",
        "/panel-control   | Publica el panel de control.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/panel-reglas",
        "/panel-rangos",
        "/panel-manual",
        "/panel-radio",
        "/panel-ticket",
        "/panel-control",
        "```",
      ].join("\n")
    )
    .setColor(0x6b4d37)
    .setFooter({ text: "Paneles fijos del servidor." });
}

function controlEmbed() {
  return new EmbedBuilder()
    .setTitle("🗃️ COMANDOS DE CONTROL INTERNO")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/invitacion      | Registra quién invitó a quién.",
        "/pendiente       | Registra un pendiente interno.",
        "/backup-info     | Muestra archivos importantes de respaldo.",
        "/status-bot      | Muestra estado actual del bot.",
        "```",
        "",
        "**Ejemplos:**",
        "```",
        "/invitacion invitado:@nuevo invitado_por:@miembro estado:En prueba",
        "/pendiente pendiente:Revisar postulación responsable:@persona prioridad:Media",
        "/backup-info",
        "/status-bot",
        "```",
      ].join("\n")
    )
    .setColor(0x4a3224)
    .setFooter({ text: "Administración interna y mantenimiento." });
}

function publicCommandsEmbed() {
  return new EmbedBuilder()
    .setTitle("🌐 COMANDOS INFORMATIVOS")
    .setDescription(
      [
        "```",
        "COMANDO          | USO",
        "-----------------|--------------------------------------------",
        "/rangos          | Muestra jerarquía oficial.",
        "/manual          | Muestra manual de la organización.",
        "/radio           | Muestra códigos de radio.",
        "/postulacion     | Muestra formato de postulación.",
        "/userinfo        | Muestra información de usuario.",
        "/ticket          | Abre un ticket privado.",
        "```",
        "",
        "**Estos comandos pueden ser útiles para miembros verificados, dependiendo de los permisos configurados.**",
      ].join("\n")
    )
    .setColor(0x6b4d37)
    .setFooter({ text: "Comandos de consulta general." });
}

function warningEmbed() {
  return new EmbedBuilder()
    .setTitle("⚠️ REGLAS DE USO DEL PANEL")
    .setDescription(
      [
        "**1.** No uses comandos de rango sin autorización.",
        "**2.** No registres sanciones falsas.",
        "**3.** No borres mensajes sin motivo.",
        "**4.** No abras tickets de prueba innecesarios.",
        "**5.** No agregues usuarios a canales privados sin permiso.",
        "**6.** Todo ascenso, degradación o blacklist debe tener motivo claro.",
        "**7.** Cualquier abuso de comandos puede registrarse como falta interna.",
        "",
        "**El mando no se demuestra abusando del panel. Se demuestra manteniendo el control.**",
      ].join("\n")
    )
    .setColor(0x2b1f18)
    .setFooter({ text: "La Orden del Diablo | Uso responsable del sistema" });
}

client.once("ready", async () => {
  try {
    console.log(`Bot conectado como ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.channels.fetch();

    const panelControl = findChannel(guild, "📟・panel-control");

    if (!panelControl) {
      console.log("No encontré el canal 📟・panel-control.");
      process.exit(1);
    }

    await clearAndSend(panelControl, [
      mainPanelEmbed(),
      memberManagementEmbed(),
      moderationEmbed(),
      ticketsEmbed(),
      communicationEmbed(),
      panelsEmbed(),
      controlEmbed(),
      publicCommandsEmbed(),
      warningEmbed(),
    ]);

    console.log("Panel completo de comandos enviado correctamente.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);