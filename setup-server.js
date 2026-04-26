require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const config = require("./config");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

function findRole(guild, name) {
  return guild.roles.cache.find((role) => role.name === name);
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

function verificationOverwrites(guild) {
  return [
    {
      id: guild.roles.everyone.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
      deny: [PermissionsBitField.Flags.SendMessages],
    },
  ];
}

function verifiedOverwrites(guild) {
  return roleOverwrite(guild, ["✅ Verificado", ...config.staffRoles]);
}

function staffOverwrites(guild) {
  return roleOverwrite(guild, config.staffRoles, [
    PermissionsBitField.Flags.ManageMessages,
    PermissionsBitField.Flags.MoveMembers,
  ]);
}

function highCommandOverwrites(guild) {
  return roleOverwrite(guild, config.highCommandRoles, [
    PermissionsBitField.Flags.ManageMessages,
    PermissionsBitField.Flags.ManageChannels,
    PermissionsBitField.Flags.MoveMembers,
  ]);
}

async function createRoles(guild) {
  for (const roleData of config.roles) {
    let role = findRole(guild, roleData.name);

    if (role) {
      console.log(`Rol ya existe: ${roleData.name}`);
      continue;
    }

    role = await guild.roles.create({
      name: roleData.name,
      color: roleData.color,
      hoist:
        roleData.name.includes("Don Supremo") ||
        roleData.name.includes("Mesa Roja"),
      mentionable: false,
      permissions: roleData.admin
        ? [PermissionsBitField.Flags.Administrator]
        : [],
      reason: "Setup profesional del servidor",
    });

    console.log(`Rol creado: ${role.name}`);
  }
}

async function createCategory(guild, name, overwrites) {
  let category = guild.channels.cache.find(
    (ch) => ch.name === name && ch.type === ChannelType.GuildCategory
  );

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

async function createVoiceChannel(guild, category, name, overwrites) {
  let channel = guild.channels.cache.find(
    (ch) => ch.name === name && ch.parentId === category.id
  );

  if (channel) {
    console.log(`Voz ya existe: ${name}`);
    return channel;
  }

  channel = await guild.channels.create({
    name,
    type: ChannelType.GuildVoice,
    parent: category.id,
    permissionOverwrites: overwrites,
  });

  console.log(`Voz creada: ${name}`);
  return channel;
}

function rulesEmbed() {
  return new EmbedBuilder()
    .setTitle("📜 Reglamento Oficial")
    .setDescription(
      config.rules.map((rule, i) => `**${i + 1}.** ${rule}`).join("\n")
    )
    .setColor(config.colors.darkRed)
    .setFooter({ text: "Debes aceptar estas reglas para entrar al servidor." });
}

function verifyEmbed() {
  return new EmbedBuilder()
    .setTitle("✅ Verificación obligatoria")
    .setDescription(
      [
        "Antes de entrar al servidor debes leer el reglamento.",
        "",
        "Al presionar el botón aceptas:",
        "• Respetar las reglas.",
        "• Respetar la jerarquía.",
        "• No filtrar información interna.",
        "• Mantener orden dentro del servidor.",
        "",
        "**Presiona el botón para recibir el rol `✅ Verificado`.**",
      ].join("\n")
    )
    .setColor(config.colors.green);
}

function ranksEmbed() {
  return new EmbedBuilder()
    .setTitle("👑 Jerarquía Oficial")
    .setDescription(
      config.ranks
        .map((rank) => `**${rank.name}**\n${rank.description}`)
        .join("\n\n")
    )
    .setColor(config.colors.bloodRed);
}

function radioEmbed() {
  return new EmbedBuilder()
    .setTitle("🩸 Código de Radio")
    .setDescription(
      config.radioCodes
        .map((item) => `**${item.code}:** ${item.meaning}`)
        .join("\n")
    )
    .setColor(config.colors.darkRed);
}

async function sendBaseMessages(guild) {
  const reglamento = guild.channels.cache.find((ch) => ch.name === "📜・reglamento");
  const verificacion = guild.channels.cache.find((ch) => ch.name === "✅・verificacion");
  const jerarquia = guild.channels.cache.find((ch) => ch.name === "👑・jerarquia");
  const codigo = guild.channels.cache.find((ch) => ch.name === "🩸・codigo-radio");
  const postulaciones = guild.channels.cache.find((ch) => ch.name === "📝・postulaciones");
  const tickets = guild.channels.cache.find((ch) => ch.name === "🎫・tickets");

  if (reglamento && reglamento.isTextBased()) {
    await reglamento.send({ embeds: [rulesEmbed()] });
  }

  if (verificacion && verificacion.isTextBased()) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("verify_member")
        .setLabel("Acepto las reglas y quiero verificarme")
        .setStyle(ButtonStyle.Success)
    );

    await verificacion.send({
      embeds: [verifyEmbed()],
      components: [row],
    });
  }

  if (jerarquia && jerarquia.isTextBased()) {
    await jerarquia.send({ embeds: [ranksEmbed()] });
  }

  if (codigo && codigo.isTextBased()) {
    await codigo.send({ embeds: [radioEmbed()] });
  }

  if (postulaciones && postulaciones.isTextBased()) {
    await postulaciones.send({
      embeds: [
        new EmbedBuilder()
          .setTitle("📝 Formato de Postulación")
          .setDescription(
            [
              "**Nombre IC:**",
              "**Edad IC:**",
              "**Experiencia en rol:**",
              "**Disponibilidad:**",
              "**¿Por qué quieres entrar?:**",
              "**¿Quién te invitó?:**",
              "**¿Aceptas respetar la jerarquía?:**",
            ].join("\n")
          )
          .setColor(config.colors.gold),
      ],
    });
  }

  if (tickets && tickets.isTextBased()) {
    await tickets.send({
      embeds: [
        new EmbedBuilder()
          .setTitle("🎫 Sistema de Tickets")
          .setDescription("Usa `/ticket` para crear un canal privado con el staff.")
          .setColor(config.colors.gold),
      ],
    });
  }
}

client.once("ready", async () => {
  try {
    console.log(`Bot conectado como ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.roles.fetch();
    await guild.channels.fetch();

    await guild.setName(config.serverName).catch(() => {});

    await createRoles(guild);
    await guild.roles.fetch();

    const catEntrada = await createCategory(
      guild,
      "🚪 ENTRADA",
      verificationOverwrites(guild)
    );

    await createTextChannel(guild, catEntrada, "📜・reglamento", verificationOverwrites(guild));
    await createTextChannel(guild, catEntrada, "✅・verificacion", verificationOverwrites(guild));

    const catInfo = await createCategory(
      guild,
      "📌 INFORMACIÓN",
      verifiedOverwrites(guild)
    );

    await createTextChannel(guild, catInfo, "👑・jerarquia", verifiedOverwrites(guild));
    await createTextChannel(guild, catInfo, "📢・anuncios", verifiedOverwrites(guild));
    await createTextChannel(guild, catInfo, "🩸・codigo-radio", verifiedOverwrites(guild));
    await createTextChannel(guild, catInfo, "📕・manual", verifiedOverwrites(guild));

    const catMiembros = await createCategory(
      guild,
      "🧍 MIEMBROS",
      verifiedOverwrites(guild)
    );

    await createTextChannel(guild, catMiembros, "💬・chat-general", verifiedOverwrites(guild));
    await createTextChannel(guild, catMiembros, "🎭・rol", verifiedOverwrites(guild));
    await createTextChannel(guild, catMiembros, "📸・evidencias", verifiedOverwrites(guild));
    await createTextChannel(guild, catMiembros, "📋・solicitudes", verifiedOverwrites(guild));

    const catSoporte = await createCategory(
      guild,
      "🎫 SOPORTE Y CONTROL",
      verifiedOverwrites(guild)
    );

    await createTextChannel(guild, catSoporte, "🎫・tickets", verifiedOverwrites(guild));
    await createTextChannel(guild, catSoporte, "📝・postulaciones", verifiedOverwrites(guild));
    await createTextChannel(guild, catSoporte, "⚠️・reportes", verifiedOverwrites(guild));

    const catStaff = await createCategory(
      guild,
      "🩸 ALTO MANDO",
      staffOverwrites(guild)
    );

    await createTextChannel(guild, catStaff, "📋・control-miembros", staffOverwrites(guild));
    await createTextChannel(guild, catStaff, "📊・actividad", staffOverwrites(guild));
    await createTextChannel(guild, catStaff, "⚠️・reportes-staff", staffOverwrites(guild));

    const catMesa = await createCategory(
      guild,
      "🔴 MESA ROJA",
      highCommandOverwrites(guild)
    );

    await createTextChannel(guild, catMesa, "🧠・decisiones", highCommandOverwrites(guild));
    await createTextChannel(guild, catMesa, "⚖️・sanciones", highCommandOverwrites(guild));
    await createTextChannel(guild, catMesa, "🔒・archivo-secreto", highCommandOverwrites(guild));
    await createTextChannel(guild, catMesa, "📜・registro-interno", highCommandOverwrites(guild));
    await createTextChannel(guild, catMesa, "📜・logs", highCommandOverwrites(guild));
await createTextChannel(guild, catMesa, "🚪・entradas-salidas", highCommandOverwrites(guild));

    const catVoz = await createCategory(
      guild,
      "🔊 VOZ GENERAL",
      verifiedOverwrites(guild)
    );

    await createVoiceChannel(guild, catVoz, "Radio 1", verifiedOverwrites(guild));
    await createVoiceChannel(guild, catVoz, "Radio 2", verifiedOverwrites(guild));
    await createVoiceChannel(guild, catVoz, "Radio 3", verifiedOverwrites(guild));
    await createVoiceChannel(guild, catVoz, "Reunión General", verifiedOverwrites(guild));

    const catVozPrivada = await createCategory(
      guild,
      "🔐 VOZ PRIVADA",
      staffOverwrites(guild)
    );

    await createVoiceChannel(guild, catVozPrivada, "🩸 Alto Mando", staffOverwrites(guild));
    await createVoiceChannel(guild, catVozPrivada, "🔴 Mesa Roja", highCommandOverwrites(guild));
    await createVoiceChannel(guild, catVozPrivada, "👑 Consejo Supremo", highCommandOverwrites(guild));

    await guild.channels.fetch();
    await sendBaseMessages(guild);

    console.log("Servidor armado correctamente.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);