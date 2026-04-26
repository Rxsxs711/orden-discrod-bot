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

function findChannel(guild, name) {
  return guild.channels.cache.find((channel) => channel.name === name);
}

function roleOverwrite(guild, roleNames, allowExtra = []) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.Connect,
        PermissionsBitField.Flags.Speak,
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
        PermissionsBitField.Flags.Connect,
        PermissionsBitField.Flags.Speak,
        ...allowExtra,
      ],
    });
  }

  return overwrites;
}

function verifiedOverwrites(guild) {
  return roleOverwrite(guild, [
    "✅ Verificado",
    "👑 Don Supremo",
    "🔴 Mesa Roja",
    "🩸 Alto Mando",
  ]);
}

function staffOverwrites(guild) {
  return roleOverwrite(guild, STAFF_ROLES, [
    PermissionsBitField.Flags.ManageMessages,
    PermissionsBitField.Flags.MoveMembers,
  ]);
}

function highCommandOverwrites(guild) {
  return roleOverwrite(guild, HIGH_COMMAND_ROLES, [
    PermissionsBitField.Flags.ManageMessages,
    PermissionsBitField.Flags.ManageChannels,
    PermissionsBitField.Flags.MoveMembers,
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

async function sendIntroIfEmpty(channel, embed) {
  if (!channel || !channel.isTextBased()) return;

  const messages = await channel.messages.fetch({ limit: 1 }).catch(() => null);

  if (messages && messages.size > 0) {
    console.log(`Mensaje no enviado porque el canal ya tiene contenido: ${channel.name}`);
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

    const catInfo =
      findCategory(guild, "📌 INFORMACIÓN") ||
      (await createCategory(guild, "📌 INFORMACIÓN", verifiedOverwrites(guild)));

    const catStaff =
      findCategory(guild, "🩸 ALTO MANDO") ||
      (await createCategory(guild, "🩸 ALTO MANDO", staffOverwrites(guild)));

    const catMesa =
      findCategory(guild, "🔴 MESA ROJA") ||
      (await createCategory(guild, "🔴 MESA ROJA", highCommandOverwrites(guild)));

    const catArchivo =
      findCategory(guild, "📁 ARCHIVO") ||
      (await createCategory(guild, "📁 ARCHIVO", verifiedOverwrites(guild)));

    const catSistema =
      findCategory(guild, "🤖 SISTEMA") ||
      (await createCategory(guild, "🤖 SISTEMA", highCommandOverwrites(guild)));

    const comoEntrar = await createTextChannel(
      guild,
      catInfo,
      "📌・como-entrar",
      verifiedOverwrites(guild)
    );

    const reglasVoz = await createTextChannel(
      guild,
      catInfo,
      "🔊・reglas-voz",
      verifiedOverwrites(guild)
    );

    const archivos = await createTextChannel(
      guild,
      catArchivo,
      "📁・archivos",
      verifiedOverwrites(guild)
    );

    const estadoBot = await createTextChannel(
      guild,
      catSistema,
      "🤖・estado-bot",
      highCommandOverwrites(guild)
    );

    const expedientes = await createTextChannel(
      guild,
      catStaff,
      "🗂️・expedientes",
      staffOverwrites(guild)
    );

    const ascensos = await createTextChannel(
      guild,
      catStaff,
      "🎖️・ascensos",
      staffOverwrites(guild)
    );

    const avisosStaff = await createTextChannel(
      guild,
      catStaff,
      "📢・avisos-staff",
      staffOverwrites(guild)
    );

    const relaciones = await createTextChannel(
      guild,
      catMesa,
      "🤝・relaciones-externas",
      highCommandOverwrites(guild)
    );

    await sendIntroIfEmpty(
      comoEntrar,
      new EmbedBuilder()
        .setTitle("📌 CÓMO ENTRAR A LA ORDEN")
        .setDescription(
          [
            "Para formar parte de **La Orden del Diablo**, sigue estos pasos:",
            "",
            "**1. Lee el reglamento completo.**",
            "Antes de entrar debes conocer las reglas internas del servidor.",
            "",
            "**2. Verifícate.**",
            "Presiona el botón en `✅・verificacion` para recibir acceso al servidor.",
            "",
            "**3. Llena postulación si se solicita.**",
            "Usa el formato en `📝・postulaciones` si deseas entrar oficialmente a la organización.",
            "",
            "**4. Espera revisión.**",
            "Alto Mando o Mesa Roja revisarán tu entrada, actividad y comportamiento.",
            "",
            "**5. Respeta la jerarquía.**",
            "Aquí los rangos se ganan por lealtad, disciplina y constancia.",
          ].join("\n")
        )
        .setColor(0x4a3224)
        .setFooter({ text: "La Orden no se pide. La Orden se gana." })
    );

    await sendIntroIfEmpty(
      reglasVoz,
      new EmbedBuilder()
        .setTitle("🔊 REGLAS DE VOZ")
        .setDescription(
          [
            "**1.** No muevas miembros sin autorización.",
            "**2.** No entres a canales privados si no tienes el rango correspondiente.",
            "**3.** No interrumpas reuniones de Alto Mando o Mesa Roja.",
            "**4.** No grites, satures ni hagas ruido innecesario.",
            "**5.** No grabes reuniones privadas sin permiso.",
            "**6.** Respeta la radio y usa claves cortas.",
            "**7.** Si un superior pide silencio, se guarda silencio.",
            "",
            "**El mal uso de voz puede terminar en sanción.**",
          ].join("\n")
        )
        .setColor(0x4a3224)
        .setFooter({ text: "Comunicación limpia. Orden primero." })
    );

    await sendIntroIfEmpty(
      archivos,
      new EmbedBuilder()
        .setTitle("📁 ARCHIVOS OFICIALES")
        .setDescription(
          [
            "Este canal sirve para guardar material importante de la organización.",
            "",
            "Aquí puedes colocar:",
            "• Logos oficiales.",
            "• Banners.",
            "• Manuales.",
            "• PDFs.",
            "• Imágenes de la organización.",
            "• Recursos para anuncios.",
            "",
            "**No subas archivos basura ni material no autorizado.**",
          ].join("\n")
        )
        .setColor(0x6b4d37)
    );

    await sendIntroIfEmpty(
      estadoBot,
      new EmbedBuilder()
        .setTitle("🤖 ESTADO DEL BOT")
        .setDescription(
          [
            "Este canal registra avisos importantes del bot.",
            "",
            "Aquí aparecerán:",
            "• Encendidos.",
            "• Reinicios.",
            "• Errores importantes.",
            "• Estado general.",
            "• Avisos técnicos.",
            "",
            "**No borres este canal si quieres controlar el sistema.**",
          ].join("\n")
        )
        .setColor(0x2b1f18)
    );

    await sendIntroIfEmpty(
      expedientes,
      new EmbedBuilder()
        .setTitle("🗂️ EXPEDIENTES DE MIEMBROS")
        .setDescription(
          [
            "Canal privado para registrar información importante de miembros.",
            "",
            "Formato recomendado:",
            "",
            "**Usuario:**",
            "**Rango actual:**",
            "**Fecha de entrada:**",
            "**Actividad:**",
            "**Warns/Sanciones:**",
            "**Observaciones:**",
            "",
            "**Todo expediente es privado y no debe filtrarse.**",
          ].join("\n")
        )
        .setColor(0x4a3224)
    );

    await sendIntroIfEmpty(
      ascensos,
      new EmbedBuilder()
        .setTitle("🎖️ ASCENSOS Y DEGRADACIONES")
        .setDescription(
          [
            "Canal privado para llevar control de movimientos de rango.",
            "",
            "Aquí se registran:",
            "• Ascensos.",
            "• Degradaciones.",
            "• Cambios de rango.",
            "• Motivos de evaluación.",
            "• Autorizaciones de Mesa Roja.",
            "",
            "Usa `/ascender` o `/degradar` para registrar movimientos de forma ordenada.",
          ].join("\n")
        )
        .setColor(0x6b4d37)
    );

    await sendIntroIfEmpty(
      avisosStaff,
      new EmbedBuilder()
        .setTitle("📢 AVISOS DE STAFF")
        .setDescription(
          [
            "Canal privado para avisos entre Alto Mando y Mesa Roja.",
            "",
            "Úsalo para:",
            "• Coordinar comunicados.",
            "• Preparar reuniones.",
            "• Avisar cambios internos.",
            "• Revisar temas antes de anunciarlos al servidor.",
            "",
            "**Lo publicado aquí no debe compartirse fuera del staff.**",
          ].join("\n")
        )
        .setColor(0x4a3224)
    );

    await sendIntroIfEmpty(
      relaciones,
      new EmbedBuilder()
        .setTitle("🤝 RELACIONES EXTERNAS")
        .setDescription(
          [
            "Canal exclusivo de Mesa Roja para controlar relaciones con grupos externos.",
            "",
            "Se puede usar para clasificar:",
            "• Aliados.",
            "• Neutrales.",
            "• Enemigos.",
            "• Pactos.",
            "• Conflictos.",
            "• Acuerdos internos.",
            "",
            "**Toda relación externa debe ser autorizada por Mesa Roja o Don Supremo.**",
          ].join("\n")
        )
        .setColor(0x4a3224)
    );

    console.log("Extras agregados correctamente.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);