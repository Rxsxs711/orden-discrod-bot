require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const STAFF_ROLES = ["👑 Don Supremo", "🔴 Mesa Roja", "🩸 Alto Mando"];
const HIGH_COMMAND_ROLES = ["👑 Don Supremo", "🔴 Mesa Roja"];

function findRole(guild, name) {
  return guild.roles.cache.find((role) => role.name === name);
}

function findCategory(guild, name) {
  return guild.channels.cache.find(
    (channel) =>
      channel.name === name && channel.type === ChannelType.GuildCategory
  );
}

function roleOverwrite(guild, roleNames, allowExtra = []) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
      ],
    },
  ];

  for (const roleName of roleNames) {
    const role = findRole(guild, roleName);
    if (!role) continue;

    overwrites.push({
      id: role.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        ...allowExtra,
      ],
    });
  }

  return overwrites;
}

function staffOverwrites(guild) {
  return roleOverwrite(guild, STAFF_ROLES, [
    PermissionsBitField.Flags.ManageMessages,
  ]);
}

function highCommandOverwrites(guild) {
  return roleOverwrite(guild, HIGH_COMMAND_ROLES, [
    PermissionsBitField.Flags.ManageMessages,
    PermissionsBitField.Flags.ManageChannels,
  ]);
}

async function createCategory(guild, name, overwrites) {
  let category = findCategory(guild, name);

  if (category) {
    console.log(`Categoría ya existe: ${name}`);
    return category;
  }

  category = await guild.channels.create({
    name,
    type: ChannelType.GuildCategory,
    permissionOverwrites: overwrites,
  });

  console.log(`Categoría creada: ${name}`);
  return category;
}

async function createTextChannel(guild, category, name, overwrites) {
  let channel = guild.channels.cache.find(
    (ch) => ch.name === name && ch.parentId === category.id
  );

  if (channel) {
    console.log(`Canal ya existe: ${name}`);
    return channel;
  }

  channel = await guild.channels.create({
    name,
    type: ChannelType.GuildText,
    parent: category.id,
    permissionOverwrites: overwrites,
  });

  console.log(`Canal creado: ${name}`);
  return channel;
}

async function sendIfEmpty(channel, embed) {
  if (!channel || !channel.isTextBased()) return;

  const messages = await channel.messages.fetch({ limit: 1 }).catch(() => null);

  if (messages && messages.size > 0) {
    console.log(`No envié mensaje porque ya hay contenido en: ${channel.name}`);
    return;
  }

  await channel.send({ embeds: [embed] });
  console.log(`Mensaje enviado en: ${channel.name}`);
}

client.once("ready", async () => {
  try {
    console.log(`Bot conectado como ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.roles.fetch();
    await guild.channels.fetch();

    const controlCategory = await createCategory(
      guild,
      "🗃️ CONTROL INTERNO",
      staffOverwrites(guild)
    );

    const mesaCategory =
      findCategory(guild, "🔴 MESA ROJA") ||
      (await createCategory(guild, "🔴 MESA ROJA", highCommandOverwrites(guild)));

    const panelControl = await createTextChannel(
      guild,
      controlCategory,
      "📟・panel-control",
      staffOverwrites(guild)
    );

    const clavesRadio = await createTextChannel(
      guild,
      controlCategory,
      "📡・claves-radio",
      staffOverwrites(guild)
    );

    const listaNegra = await createTextChannel(
      guild,
      mesaCategory,
      "⛔・lista-negra",
      highCommandOverwrites(guild)
    );

    const invitaciones = await createTextChannel(
      guild,
      controlCategory,
      "🔗・invitaciones",
      staffOverwrites(guild)
    );

    const registroIds = await createTextChannel(
      guild,
      controlCategory,
      "🪪・registro-ids",
      staffOverwrites(guild)
    );

    const pendientes = await createTextChannel(
      guild,
      controlCategory,
      "📌・pendientes",
      staffOverwrites(guild)
    );

    await sendIfEmpty(
      panelControl,
      new EmbedBuilder()
        .setTitle("📟 Panel de Control | La Orden del Diablo")
        .setDescription(
          [
            "**Panel exclusivo para Don Supremo, Mesa Roja y Alto Mando.**",
            "",
            "Desde aquí se administra el control interno de la organización.",
            "",
            "**Comandos principales:**",
            "",
            "👤 `/registrar-id` — Registrar datos de un miembro.",
            "🔗 `/invitacion` — Registrar quién invitó a quién.",
            "⛔ `/blacklist` — Agregar usuario a lista negra.",
            "📌 `/pendiente` — Crear pendiente interno.",
            "📡 `/claves-radio` — Publicar tabla de claves.",
            "📊 `/status-bot` — Revisar estado del bot.",
            "",
            "**Aviso:**",
            "Cualquier mal uso de este panel puede terminar en sanción interna o degradación.",
          ].join("\n")
        )
        .setColor(0x4a3224)
        .setFooter({ text: "La Orden del Diablo | Control interno" })
    );

    await sendIfEmpty(
      clavesRadio,
      new EmbedBuilder()
        .setTitle("📡 Claves de Radio | La Orden del Diablo")
        .setDescription(
          [
            "Estas claves deben usarse para comunicación corta, discreta y ordenada.",
            "",
            "```",
            "Clave      | Significado",
            "-----------|---------------------------",
            "Mesa       | Reunión",
            "Libro      | Dudas o pendientes",
            "Campana    | Policía cerca",
            "Tierra     | Zona propia",
            "Humo       | Peligro",
            "Pacto      | Trato cerrado",
            "Alma       | Recluta",
            "Sello      | Trabajo terminado",
            "Bajo       | Mantener discreción",
            "Corte      | Salir de escena",
            "Eco        | Repetir información",
            "Bronce     | Vestimenta oficial",
            "Puerta     | Punto de entrada",
            "Sombra     | Vigilancia",
            "Limpio     | Sin riesgo visible",
            "```",
            "",
            "**Ejemplo de radio:**",
            "`Campana cerca de Tierra. Mantengan Bajo y hagan Corte por Puerta dos.`",
          ].join("\n")
        )
        .setColor(0x6b4d37)
        .setFooter({ text: "Comunicación breve, clara y discreta." })
    );

    await sendIfEmpty(
      listaNegra,
      new EmbedBuilder()
        .setTitle("⛔ Lista Negra")
        .setDescription(
          [
            "Canal exclusivo para usuarios vetados o personas que no deben ser readmitidas sin autorización.",
            "",
            "**Formato recomendado:**",
            "",
            "```",
            "Usuario:",
            "ID:",
            "Motivo:",
            "Fecha:",
            "Autorizado por:",
            "¿Puede volver?: Sí/No",
            "Notas:",
            "```",
            "",
            "**Toda entrada en lista negra debe tener motivo claro.**",
          ].join("\n")
        )
        .setColor(0x2b1f18)
    );

    await sendIfEmpty(
      invitaciones,
      new EmbedBuilder()
        .setTitle("🔗 Registro de Invitaciones")
        .setDescription(
          [
            "Canal para registrar quién invitó a cada persona.",
            "",
            "**Formato recomendado:**",
            "",
            "```",
            "Invitado:",
            "Invitado por:",
            "Fecha:",
            "Estado: En prueba / Aceptado / Rechazado",
            "Observación:",
            "```",
            "",
            "Esto ayuda a mantener control de ingresos y responsabilidades.",
          ].join("\n")
        )
        .setColor(0x4a3224)
    );

    await sendIfEmpty(
      registroIds,
      new EmbedBuilder()
        .setTitle("🪪 Registro de IDs")
        .setDescription(
          [
            "Canal para registrar IDs de Discord y evitar confusión si cambian nombres.",
            "",
            "**Formato recomendado:**",
            "",
            "```",
            "Usuario:",
            "ID Discord:",
            "Nombre IC:",
            "Rango:",
            "Fecha de ingreso:",
            "Registrado por:",
            "```",
            "",
            "**El ID es más importante que el nombre.**",
          ].join("\n")
        )
        .setColor(0x6b4d37)
    );

    await sendIfEmpty(
      pendientes,
      new EmbedBuilder()
        .setTitle("📌 Pendientes Internos")
        .setDescription(
          [
            "Canal para tareas importantes de Alto Mando y Mesa Roja.",
            "",
            "**Formato recomendado:**",
            "",
            "```",
            "Pendiente:",
            "Responsable:",
            "Prioridad: Baja / Media / Alta",
            "Fecha límite:",
            "Estado: Pendiente / En revisión / Terminado",
            "Notas:",
            "```",
            "",
            "Sirve para que nada importante se pierda entre mensajes.",
          ].join("\n")
        )
        .setColor(0x4a3224)
    );

    console.log("Paneles y canales de control agregados correctamente.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);