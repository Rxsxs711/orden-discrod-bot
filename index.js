require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ChannelType,
  PermissionsBitField,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const config = require("./config");
const storage = require("./storage");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
  
});

function findRole(guild, name) {
  return guild.roles.cache.find((role) => role.name === name);
}

function findChannel(guild, name) {
  return guild.channels.cache.find((channel) => channel.name === name);
}

function hasStaffPower(member) {
  return (
    member.permissions.has(PermissionsBitField.Flags.Administrator) ||
    member.roles.cache.some((role) => config.staffRoles.includes(role.name))
  );
}

function hasHighCommand(member) {
  return (
    member.permissions.has(PermissionsBitField.Flags.Administrator) ||
    member.roles.cache.some((role) => config.highCommandRoles.includes(role.name))
  );
}

async function sendLog(guild, title, description, color = config.colors.gray) {
  const logChannel =
    findChannel(guild, "📜・logs") ||
    findChannel(guild, "📜・registro-interno");

  if (!logChannel || !logChannel.isTextBased()) return;

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp();

  await logChannel.send({ embeds: [embed] }).catch(() => {});
}

function rulesEmbed() {
  return new EmbedBuilder()
    .setTitle("📜 Reglamento Oficial")
    .setDescription(
      config.rules.map((rule, i) => `**${i + 1}.** ${rule}`).join("\n")
    )
    .setColor(config.colors.darkRed)
    .setFooter({ text: "La Orden del Diablo | Reglamento interno" });
}

function ranksEmbed() {
  return new EmbedBuilder()
    .setTitle("👑 Jerarquía Oficial")
    .setDescription(
      config.ranks.map((rank) => `**${rank.name}**\n${rank.description}`).join("\n\n")
    )
    .setColor(config.colors.bloodRed);
}

function manualEmbed() {
  return new EmbedBuilder()
    .setTitle("📕 Manual de la Organización")
    .setDescription(
      [
        "**Principios:**",
        "• Respeto absoluto a la jerarquía.",
        "• Lealtad y discreción.",
        "• Comunicación clara en radio.",
        "• Evidencia obligatoria en reportes.",
        "• Cero filtraciones internas.",
        "",
        "**Ascensos:**",
        "Se ganan por actividad, disciplina, confianza, constancia y apoyo al grupo.",
        "",
        "**Canales privados:**",
        "Solo entran rangos autorizados. Está prohibido mover gente sin permiso.",
        "",
        "**Tickets:**",
        "Se usan para dudas, reportes, postulaciones especiales o asuntos privados.",
      ].join("\n")
    )
    .setColor(config.colors.darkRed);
}

function radioEmbed() {
  return new EmbedBuilder()
    .setTitle("🩸 Código de Radio")
    .setDescription(
      config.radioCodes.map((item) => `**${item.code}:** ${item.meaning}`).join("\n")
    )
    .setColor(config.colors.darkRed);
}

function postulacionEmbed() {
  return new EmbedBuilder()
    .setTitle("📝 Formato de Postulación")
    .setDescription(
      [
        "**Copia y llena este formato:**",
        "",
        "**Nombre IC:**",
        "**Edad IC:**",
        "**Experiencia en rol:**",
        "**Disponibilidad:**",
        "**¿Por qué quieres entrar?:**",
        "**¿Quién te invitó?:**",
        "**¿Aceptas respetar la jerarquía?:**",
      ].join("\n")
    )
    .setColor(config.colors.gold);
}

function ticketPanelEmbed() {
  return new EmbedBuilder()
    .setTitle("🎫 Panel de Tickets")
    .setDescription(
      "Presiona el botón para abrir un ticket privado con el staff.\n\nÚsalo para reportes, dudas, postulaciones especiales o asuntos internos."
    )
    .setColor(config.colors.gold);
}

function openTicketRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("open_ticket")
      .setLabel("Abrir ticket")
      .setStyle(ButtonStyle.Primary)
  );
}

function closeTicketRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("close_ticket")
      .setLabel("Cerrar ticket")
      .setStyle(ButtonStyle.Danger)
  );
}

async function createTicket(interaction) {
  const verifiedRole = findRole(interaction.guild, "✅ Verificado");

  if (verifiedRole && !interaction.member.roles.cache.has(verifiedRole.id)) {
    return interaction.reply({
      content: "Debes verificarte antes de abrir tickets.",
      ephemeral: true,
    });
  }

  const safeUsername = interaction.user.username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .slice(0, 20);

  const existing = interaction.guild.channels.cache.find(
    (ch) => ch.name === `ticket-${safeUsername}`
  );

  if (existing) {
    return interaction.reply({
      content: `Ya tienes un ticket abierto: ${existing}`,
      ephemeral: true,
    });
  }

  const category = interaction.guild.channels.cache.find(
    (ch) => ch.name === "🎫 SOPORTE Y CONTROL" && ch.type === ChannelType.GuildCategory
  );

  const permissionOverwrites = [
    {
      id: interaction.guild.roles.everyone.id,
      deny: [PermissionsBitField.Flags.ViewChannel],
    },
    {
      id: interaction.user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
  ];

  for (const staffRoleName of config.staffRoles) {
    const staffRole = findRole(interaction.guild, staffRoleName);

    if (staffRole) {
      permissionOverwrites.push({
        id: staffRole.id,
        allow: [
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.ReadMessageHistory,
          PermissionsBitField.Flags.ManageMessages,
        ],
      });
    }
  }

  const ticketChannel = await interaction.guild.channels.create({
    name: `ticket-${safeUsername}`,
    type: ChannelType.GuildText,
    parent: category ? category.id : null,
    permissionOverwrites,
  });

  await ticketChannel.send({
    content: `${interaction.user}`,
    embeds: [
      new EmbedBuilder()
        .setTitle("🎫 Ticket Abierto")
        .setDescription(
          "Explica tu situación con claridad. Un miembro del staff responderá cuando pueda."
        )
        .setColor(config.colors.gold),
    ],
    components: [closeTicketRow()],
  });

  storage.addTicketLog({
    guildId: interaction.guild.id,
    userId: interaction.user.id,
    username: interaction.user.tag,
    action: "opened",
    channelName: ticketChannel.name,
  });

  await sendLog(
    interaction.guild,
    "🎫 Ticket abierto",
    `${interaction.user} abrió ${ticketChannel}.`,
    config.colors.gold
  );

  return interaction.reply({
    content: `Ticket creado: ${ticketChannel}`,
    ephemeral: true,
  });
}

async function closeTicket(interaction) {
  if (!hasStaffPower(interaction.member)) {
    return interaction.reply({
      content: "No tienes permiso para cerrar tickets.",
      ephemeral: true,
    });
  }

  if (!interaction.channel.name.startsWith("ticket-")) {
    return interaction.reply({
      content: "Esto solo se puede usar dentro de un ticket.",
      ephemeral: true,
    });
  }

  storage.addTicketLog({
    guildId: interaction.guild.id,
    userId: interaction.user.id,
    username: interaction.user.tag,
    action: "closed",
    channelName: interaction.channel.name,
  });

  await sendLog(
    interaction.guild,
    "🔒 Ticket cerrado",
    `${interaction.user} cerró ${interaction.channel.name}.`,
    config.colors.darkRed
  );

  await interaction.reply({
    content: "Cerrando ticket...",
    ephemeral: true,
  });

  setTimeout(() => {
    interaction.channel.delete().catch(() => {});
  }, 1500);
}

client.once("ready", async () => {
  console.log(`Bot activo como ${client.user.tag}`);

    client.on("guildMemberAdd", async (member) => {
  try {
    const welcomeChannel =
      findChannel(member.guild, "👋・bienvenida") ||
      findChannel(member.guild, "bienvenida") ||
      findChannel(member.guild, "welcome");

    if (!welcomeChannel || !welcomeChannel.isTextBased()) return;

    const embed = new EmbedBuilder()
      .setColor(0x4a3224)
      .setTitle("BIENVENID@ AL DISCORD")
      .setDescription(
        [
          `¡Bienvenid@, ${member}!`,
          "",
          "Te has unido al Discord oficial de **La Orden del Diablo**.",
          "",
          "➤ Dirígete a `📜・reglamento` para leer las reglas.",
          "➤ Después entra a `✅・verificacion` para obtener acceso.",
          "➤ Consulta `👑・jerarquia` para conocer la estructura.",
          "➤ Revisa `📕・manual` y `📡・claves` para conocer el funcionamiento interno.",
          "",
          "**La entrada se gana con orden, respeto y verificación.**",
        ].join("\n")
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setImage("https://discordapp.com/channels/1497660804005367858/1497759077961568377/1497776622462570529")
      .setFooter({
        text: `La Orden del Diablo | Bienvenida`,
      })
      .setTimestamp();

    await welcomeChannel.send({
      content: `Bienvenido ${member}`,
      embeds: [embed],
    });
  } catch (error) {
    console.error("Error al enviar bienvenida:", error);
  }
});
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.channels.fetch();

    const statusChannel = findChannel(guild, "🤖・estado-bot");

    if (statusChannel && statusChannel.isTextBased()) {
      const embed = new EmbedBuilder()
        .setTitle("🤖 Bot encendido")
        .setDescription(
          [
            `**Bot:** ${client.user.tag}`,
            `**Estado:** Online`,
            `**Inicio:** <t:${Math.floor(Date.now() / 1000)}:F>`,
            "",
            "Sistema de verificación, tickets, rangos y logs activo.",
          ].join("\n")
        )
        .setColor(config.colors.green || 0x1f8b4c)
        .setTimestamp();

      await statusChannel.send({ embeds: [embed] });
    }
  } catch (error) {
    console.error("No se pudo enviar estado del bot:", error);
  }
});

client.on("guildMemberAdd", async (member) => {
  const channel =
    findChannel(member.guild, "🚪・entradas-salidas") ||
    findChannel(member.guild, "📜・logs");

  if (!channel || !channel.isTextBased()) return;

  const embed = new EmbedBuilder()
    .setTitle("🚪 Nuevo miembro")
    .setDescription(
      `${member} entró al servidor.\n\nDebe leer el reglamento y verificarse para acceder.`
    )
    .setColor(config.colors.green)
    .setTimestamp();

  await channel.send({ embeds: [embed] }).catch(() => {});
});

client.on("guildMemberRemove", async (member) => {
  const channel =
    findChannel(member.guild, "🚪・entradas-salidas") ||
    findChannel(member.guild, "📜・logs");

  if (!channel || !channel.isTextBased()) return;

  const embed = new EmbedBuilder()
    .setTitle("🚪 Miembro salió")
    .setDescription(`${member.user.tag} salió del servidor.`)
    .setColor(config.colors.darkRed)
    .setTimestamp();

  await channel.send({ embeds: [embed] }).catch(() => {});
});

client.on("interactionCreate", async (interaction) => {
  try {
    if (interaction.isButton()) {
      if (interaction.customId === "verify_member") {
        const verifiedRole = findRole(interaction.guild, "✅ Verificado");
        const iniciadoRole = findRole(interaction.guild, "🕯️ Iniciado");

        if (!verifiedRole) {
          return interaction.reply({
            content: "No existe el rol ✅ Verificado.",
            ephemeral: true,
          });
        }

        await interaction.member.roles.add(verifiedRole);

        if (iniciadoRole && !interaction.member.roles.cache.has(iniciadoRole.id)) {
          await interaction.member.roles.add(iniciadoRole);
        }

        await sendLog(
          interaction.guild,
          "✅ Usuario verificado",
          `${interaction.user} se verificó correctamente.`,
          config.colors.green
        );

        return interaction.reply({
          content: "✅ Verificación completada. Ya puedes entrar al servidor.",
          ephemeral: true,
        });
      }

      if (interaction.customId === "open_ticket") {
        return createTicket(interaction);
      }

      if (interaction.customId === "close_ticket") {
        return closeTicket(interaction);
      }
    }

    if (!interaction.isChatInputCommand()) return;

    const commandName = interaction.commandName;

    if (commandName === "rangos") {
      return interaction.reply({ embeds: [ranksEmbed()] });
    }

    if (commandName === "manual") {
      return interaction.reply({ embeds: [manualEmbed()] });
    }

    if (commandName === "radio") {
      return interaction.reply({ embeds: [radioEmbed()] });
    }

    if (commandName === "postulacion") {
      return interaction.reply({ embeds: [postulacionEmbed()] });
    }

    if (commandName === "panel-ticket") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      await interaction.channel.send({
        embeds: [ticketPanelEmbed()],
        components: [openTicketRow()],
      });

      return interaction.reply({
        content: "Panel de tickets publicado.",
        ephemeral: true,
      });
    }

    if (commandName === "ticket") {
      return createTicket(interaction);
    }

    if (commandName === "cerrar-ticket") {
      return closeTicket(interaction);
    }

    if (commandName === "add-ticket") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      if (!interaction.channel.name.startsWith("ticket-")) {
        return interaction.reply({
          content: "Este comando solo se usa dentro de un ticket.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");

      await interaction.channel.permissionOverwrites.edit(user.id, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true,
      });

      await sendLog(
        interaction.guild,
        "➕ Usuario agregado a ticket",
        `${interaction.user} agregó a ${user} en ${interaction.channel}.`,
        config.colors.green
      );

      return interaction.reply({
        content: `✅ ${user} fue agregado al ticket.`,
        ephemeral: true,
      });
    }

    if (commandName === "remove-ticket") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      if (!interaction.channel.name.startsWith("ticket-")) {
        return interaction.reply({
          content: "Este comando solo se usa dentro de un ticket.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");

      await interaction.channel.permissionOverwrites.delete(user.id);

      await sendLog(
        interaction.guild,
        "➖ Usuario quitado de ticket",
        `${interaction.user} quitó a ${user} de ${interaction.channel}.`,
        config.colors.darkRed
      );

      return interaction.reply({
        content: `✅ ${user} fue removido del ticket.`,
        ephemeral: true,
      });
    }

    if (commandName === "rename-ticket") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      if (!interaction.channel.name.startsWith("ticket-")) {
        return interaction.reply({
          content: "Este comando solo se usa dentro de un ticket.",
          ephemeral: true,
        });
      }

      const name = interaction.options
        .getString("nombre")
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .slice(0, 40);

      await interaction.channel.setName(`ticket-${name}`);

      return interaction.reply({
        content: `✅ Ticket renombrado a ticket-${name}.`,
        ephemeral: true,
      });
    }

    if (commandName === "anunciar") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const mensaje = interaction.options.getString("mensaje");
      const channel = findChannel(interaction.guild, "📢・anuncios") || interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("📢 Anuncio Oficial")
        .setDescription(mensaje)
        .setColor(config.colors.bloodRed)
        .setFooter({ text: `Anunciado por ${interaction.user.tag}` })
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      await sendLog(
        interaction.guild,
        "📢 Anuncio enviado",
        `${interaction.user} envió un anuncio en ${channel}.`,
        config.colors.bloodRed
      );

      return interaction.reply({
        content: "Anuncio enviado correctamente.",
        ephemeral: true,
      });
    }

    if (commandName === "decir") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const mensaje = interaction.options.getString("mensaje");

      await interaction.channel.send(mensaje);

      return interaction.reply({
        content: "Mensaje enviado.",
        ephemeral: true,
      });
    }

    if (commandName === "embed") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const titulo = interaction.options.getString("titulo");
      const mensaje = interaction.options.getString("mensaje");

      const embed = new EmbedBuilder()
        .setTitle(titulo)
        .setDescription(mensaje)
        .setColor(config.colors.darkRed)
        .setTimestamp();

      await interaction.channel.send({ embeds: [embed] });

      return interaction.reply({
        content: "Embed enviado.",
        ephemeral: true,
      });
    }

    if (commandName === "limpiar") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const cantidad = interaction.options.getInteger("cantidad");

      if (cantidad < 1 || cantidad > 100) {
        return interaction.reply({
          content: "La cantidad debe estar entre 1 y 100.",
          ephemeral: true,
        });
      }

      const deleted = await interaction.channel.bulkDelete(cantidad, true);

      await sendLog(
        interaction.guild,
        "🧹 Mensajes eliminados",
        `${interaction.user} borró ${deleted.size} mensajes en ${interaction.channel}.`,
        config.colors.gray
      );

      return interaction.reply({
        content: `Se borraron ${deleted.size} mensajes.`,
        ephemeral: true,
      });
    }

    if (commandName === "rango") {
      if (!hasHighCommand(interaction.member)) {
        return interaction.reply({
          content: "Solo Don Supremo o Mesa Roja pueden asignar rangos.",
          ephemeral: true,
        });
      }

      const targetUser = interaction.options.getUser("usuario");
      const roleName = interaction.options.getString("rol");
      const accion = interaction.options.getString("accion");

      const member = await interaction.guild.members.fetch(targetUser.id);
      const role = findRole(interaction.guild, roleName);

      if (!role) {
        return interaction.reply({ content: "Ese rol no existe.", ephemeral: true });
      }

      if (accion === "asignar") {
        await member.roles.add(role);
      } else {
        await member.roles.remove(role);
      }

      await sendLog(
        interaction.guild,
        "🎖️ Rango modificado",
        `${interaction.user} ejecutó **${accion}** para ${targetUser} con el rol **${roleName}**.`,
        config.colors.gold
      );

      return interaction.reply({
        content: `✅ Acción realizada: ${accion} ${roleName} a ${targetUser}.`,
        ephemeral: true,
      });
    }

    if (commandName === "ascender" || commandName === "degradar") {
      if (!hasHighCommand(interaction.member)) {
        return interaction.reply({
          content: "Solo Don Supremo o Mesa Roja pueden usar este comando.",
          ephemeral: true,
        });
      }

      const targetUser = interaction.options.getUser("usuario");
      const roleName = interaction.options.getString("rango");
      const motivo = interaction.options.getString("motivo");

      const member = await interaction.guild.members.fetch(targetUser.id);
      const newRole = findRole(interaction.guild, roleName);

      if (!newRole) {
        return interaction.reply({ content: "Ese rango no existe.", ephemeral: true });
      }

      for (const assignableRole of config.assignableRoles) {
        const role = findRole(interaction.guild, assignableRole);
        if (role && member.roles.cache.has(role.id)) {
          await member.roles.remove(role).catch(() => {});
        }
      }

      await member.roles.add(newRole);

      storage.addRankLog({
        guildId: interaction.guild.id,
        action: commandName,
        userId: targetUser.id,
        username: targetUser.tag,
        newRole: roleName,
        reason: motivo,
        moderatorId: interaction.user.id,
        moderatorName: interaction.user.tag,
      });

      const title =
        commandName === "ascender"
          ? "🎖️ Ascenso registrado"
          : "📉 Degradación registrada";

      const embed = new EmbedBuilder()
        .setTitle(title)
        .addFields(
          { name: "Usuario", value: `${targetUser}`, inline: true },
          { name: "Nuevo rango", value: roleName, inline: true },
          { name: "Autorizado por", value: `${interaction.user}`, inline: true },
          { name: "Motivo", value: motivo }
        )
        .setColor(commandName === "ascender" ? config.colors.gold : config.colors.darkRed)
        .setTimestamp();

      const registro =
        findChannel(interaction.guild, "📜・registro-interno") ||
        findChannel(interaction.guild, "📜・logs") ||
        interaction.channel;

      await registro.send({ embeds: [embed] });

      return interaction.reply({
        content: `✅ ${targetUser} ahora tiene el rango ${roleName}.`,
        ephemeral: true,
      });
    }

    if (commandName === "warn") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const user = interaction.options.getUser("usuario");
      const motivo = interaction.options.getString("motivo");

      storage.addWarning({
        guildId: interaction.guild.id,
        userId: user.id,
        username: user.tag,
        reason: motivo,
        moderatorId: interaction.user.id,
        moderatorName: interaction.user.tag,
      });

      const totalWarns = storage.getWarnings(user.id, interaction.guild.id).length;

      const embed = new EmbedBuilder()
        .setTitle("⚠️ Advertencia registrada")
        .addFields(
          { name: "Usuario", value: `${user}`, inline: true },
          { name: "Moderador", value: `${interaction.user}`, inline: true },
          { name: "Total de warns", value: `${totalWarns}`, inline: true },
          { name: "Motivo", value: motivo }
        )
        .setColor(config.colors.gold)
        .setTimestamp();

      const channel =
        findChannel(interaction.guild, "⚖️・sanciones") ||
        findChannel(interaction.guild, "📜・logs") ||
        interaction.channel;

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `⚠️ Warn registrado para ${user}. Total: ${totalWarns}.`,
        ephemeral: true,
      });
    }

    if (commandName === "warnings") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const user = interaction.options.getUser("usuario");
      const warns = storage.getWarnings(user.id, interaction.guild.id);

      const description =
        warns.length === 0
          ? "Este usuario no tiene advertencias."
          : warns
              .slice(-10)
              .map(
                (warn, index) =>
                  `**${index + 1}.** ${warn.reason}\nModerador: ${warn.moderatorName}\nFecha: ${new Date(
                    warn.createdAt
                  ).toLocaleString()}`
              )
              .join("\n\n");

      const embed = new EmbedBuilder()
        .setTitle(`⚠️ Warnings de ${user.tag}`)
        .setDescription(description)
        .setColor(config.colors.gold)
        .setFooter({ text: `Total de warns: ${warns.length}` });

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (commandName === "clear-warns") {
      if (!hasHighCommand(interaction.member)) {
        return interaction.reply({
          content: "Solo Don Supremo o Mesa Roja pueden limpiar warns.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");
      const removed = storage.clearWarnings(user.id, interaction.guild.id);

      await sendLog(
        interaction.guild,
        "🧹 Warnings limpiados",
        `${interaction.user} limpió ${removed} warns de ${user}.`,
        config.colors.green
      );

      return interaction.reply({
        content: `✅ Se limpiaron ${removed} warns de ${user}.`,
        ephemeral: true,
      });
    }

    if (commandName === "sancion") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const usuario = interaction.options.getUser("usuario");
      const motivo = interaction.options.getString("motivo");

      const channel =
        findChannel(interaction.guild, "⚖️・sanciones") || interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("⚖️ Sanción Registrada")
        .addFields(
          { name: "Usuario", value: `${usuario}`, inline: true },
          { name: "Registrada por", value: `${interaction.user}`, inline: true },
          { name: "Motivo", value: motivo }
        )
        .setColor(config.colors.darkRed)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: "Sanción registrada correctamente.",
        ephemeral: true,
      });
    }

    if (commandName === "verificar") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const targetUser = interaction.options.getUser("usuario");
      const member = await interaction.guild.members.fetch(targetUser.id);

      const verifiedRole = findRole(interaction.guild, "✅ Verificado");
      const iniciadoRole = findRole(interaction.guild, "🕯️ Iniciado");

      if (verifiedRole) await member.roles.add(verifiedRole);
      if (iniciadoRole) await member.roles.add(iniciadoRole);

      await sendLog(
        interaction.guild,
        "✅ Verificación manual",
        `${interaction.user} verificó manualmente a ${targetUser}.`,
        config.colors.green
      );

      return interaction.reply({
        content: `✅ ${targetUser} fue verificado manualmente.`,
        ephemeral: true,
      });
    }

    if (commandName === "userinfo") {
      const user = interaction.options.getUser("usuario") || interaction.user;
      const member = await interaction.guild.members.fetch(user.id);

      const roles =
        member.roles.cache
          .filter((role) => role.name !== "@everyone")
          .map((role) => `${role}`)
          .join(", ") || "Sin roles";

      const warns = storage.getWarnings(user.id, interaction.guild.id);

      const embed = new EmbedBuilder()
        .setTitle("👤 Información de usuario")
        .setThumbnail(user.displayAvatarURL())
        .addFields(
          { name: "Usuario", value: `${user}`, inline: true },
          { name: "ID", value: user.id, inline: true },
          {
            name: "Cuenta creada",
            value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
          },
          {
            name: "Entró al servidor",
            value: member.joinedTimestamp
              ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`
              : "No disponible",
          },
          { name: "Warnings", value: `${warns.length}`, inline: true },
          { name: "Roles", value: roles.slice(0, 1000) }
        )
        .setColor(config.colors.gold);

      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "panel-reglas") {
      await interaction.channel.send({ embeds: [rulesEmbed()] });
      return interaction.reply({ content: "Panel de reglas publicado.", ephemeral: true });
    }

    if (commandName === "panel-rangos") {
      await interaction.channel.send({ embeds: [ranksEmbed()] });
      return interaction.reply({ content: "Panel de rangos publicado.", ephemeral: true });
    }

    if (commandName === "panel-manual") {
      await interaction.channel.send({ embeds: [manualEmbed()] });
      return interaction.reply({ content: "Panel de manual publicado.", ephemeral: true });
    }

    if (commandName === "panel-radio") {
      await interaction.channel.send({ embeds: [radioEmbed()] });
      return interaction.reply({ content: "Panel de radio publicado.", ephemeral: true });
    }
    if (commandName === "status-bot") {
      const uptimeSeconds = Math.floor(process.uptime());
      const hours = Math.floor(uptimeSeconds / 3600);
      const minutes = Math.floor((uptimeSeconds % 3600) / 60);
      const seconds = uptimeSeconds % 60;

      const embed = new EmbedBuilder()
        .setTitle("🤖 Estado del bot")
        .addFields(
          { name: "Estado", value: "Online", inline: true },
          { name: "Ping", value: `${client.ws.ping}ms`, inline: true },
          {
            name: "Tiempo encendido",
            value: `${hours}h ${minutes}m ${seconds}s`,
            inline: true,
          },
          {
            name: "Servidor",
            value: interaction.guild.name,
            inline: true,
          },
          {
            name: "Sistema",
            value: "Verificación, tickets, rangos, warns y logs activos.",
          }
        )
        .setColor(config.colors.green || 0x1f8b4c)
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (commandName === "backup-info") {
      if (!hasHighCommand(interaction.member)) {
        return interaction.reply({
          content: "Solo Don Supremo o Mesa Roja pueden ver esta información.",
          ephemeral: true,
        });
      }

      const embed = new EmbedBuilder()
        .setTitle("🧾 Archivos importantes para respaldo")
        .setDescription(
          [
            "Guarda copia de estos archivos para no perder tu bot:",
            "",
            "`config.js`",
            "`index.js`",
            "`deploy-commands.js`",
            "`setup-server.js`",
            "`storage.js`",
            "`send-texts.js`",
            "`add-extras.js`",
            "`data/database.json`",
            "",
            "**Nunca compartas ni subas a GitHub:**",
            "` .env `",
            "",
            "El archivo `.env` contiene el token del bot.",
          ].join("\n")
        )
        .setColor(config.colors.gold || 0xd4af37);

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (commandName === "expediente") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para registrar expedientes.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");
      const observacion = interaction.options.getString("observacion");

      const channel =
        findChannel(interaction.guild, "🗂️・expedientes") ||
        findChannel(interaction.guild, "📜・registro-interno") ||
        interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("🗂️ Registro de expediente")
        .addFields(
          { name: "Usuario", value: `${user}`, inline: true },
          { name: "Registrado por", value: `${interaction.user}`, inline: true },
          { name: "Observación", value: observacion }
        )
        .setColor(config.colors.darkRed || 0x7a0000)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `✅ Expediente registrado para ${user}.`,
        ephemeral: true,
      });
    }
        if (commandName === "blacklist") {
      if (!hasHighCommand(interaction.member)) {
        return interaction.reply({
          content: "Solo Don Supremo o Mesa Roja pueden usar lista negra.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");
      const motivo = interaction.options.getString("motivo");
      const puedeVolver = interaction.options.getString("puede_volver");

      const channel =
        findChannel(interaction.guild, "⛔・lista-negra") ||
        findChannel(interaction.guild, "📜・registro-interno") ||
        interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("⛔ Registro en Lista Negra")
        .addFields(
          { name: "Usuario", value: `${user}`, inline: true },
          { name: "ID", value: user.id, inline: true },
          { name: "Registrado por", value: `${interaction.user}`, inline: true },
          { name: "Motivo", value: motivo },
          { name: "¿Puede volver?", value: puedeVolver, inline: true }
        )
        .setColor(config.colors.darkRed || 0x2b1f18)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `⛔ ${user} fue registrado en lista negra.`,
        ephemeral: true,
      });
    }

    if (commandName === "invitacion") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para registrar invitaciones.",
          ephemeral: true,
        });
      }

      const invitado = interaction.options.getUser("invitado");
      const invitadoPor = interaction.options.getUser("invitado_por");
      const estado = interaction.options.getString("estado");
      const observacion =
        interaction.options.getString("observacion") || "Sin observación.";

      const channel =
        findChannel(interaction.guild, "🔗・invitaciones") || interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("🔗 Invitación Registrada")
        .addFields(
          { name: "Invitado", value: `${invitado}`, inline: true },
          { name: "Invitado por", value: `${invitadoPor}`, inline: true },
          { name: "Estado", value: estado, inline: true },
          { name: "Observación", value: observacion },
          { name: "Registrado por", value: `${interaction.user}`, inline: true }
        )
        .setColor(config.colors.gold || 0x6b4d37)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `✅ Invitación de ${invitado} registrada.`,
        ephemeral: true,
      });
    }

    if (commandName === "registrar-id") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para registrar IDs.",
          ephemeral: true,
        });
      }

      const user = interaction.options.getUser("usuario");
      const nombreIc = interaction.options.getString("nombre_ic");
      const rango = interaction.options.getString("rango");

      const channel =
        findChannel(interaction.guild, "🪪・registro-ids") || interaction.channel;

      const embed = new EmbedBuilder()
        .setTitle("🪪 Registro de ID")
        .addFields(
          { name: "Usuario", value: `${user}`, inline: true },
          { name: "ID Discord", value: user.id, inline: true },
          { name: "Nombre IC", value: nombreIc, inline: true },
          { name: "Rango", value: rango, inline: true },
          { name: "Registrado por", value: `${interaction.user}`, inline: true }
        )
        .setColor(config.colors.gold || 0x6b4d37)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `✅ ID de ${user} registrado.`,
        ephemeral: true,
      });
    }

    if (commandName === "pendiente") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para registrar pendientes.",
          ephemeral: true,
        });
      }

      const pendiente = interaction.options.getString("pendiente");
      const responsable = interaction.options.getUser("responsable");
      const prioridad = interaction.options.getString("prioridad");

      const channel =
        findChannel(interaction.guild, "📌・pendientes") || interaction.channel;

      const color =
        prioridad === "Alta"
          ? 0x7a0000
          : prioridad === "Media"
          ? 0x6b4d37
          : 0x2b1f18;

      const embed = new EmbedBuilder()
        .setTitle("📌 Pendiente Interno")
        .addFields(
          { name: "Pendiente", value: pendiente },
          { name: "Responsable", value: `${responsable}`, inline: true },
          { name: "Prioridad", value: prioridad, inline: true },
          { name: "Estado", value: "Pendiente", inline: true },
          { name: "Registrado por", value: `${interaction.user}`, inline: true }
        )
        .setColor(color)
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `📌 Pendiente registrado para ${responsable}.`,
        ephemeral: true,
      });
    }

    if (commandName === "panel-control") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para publicar el panel.",
          ephemeral: true,
        });
      }

      const embed = new EmbedBuilder()
        .setTitle("📟 Panel de Control | La Orden del Diablo")
        .setDescription(
          [
            "**Panel exclusivo para Don Supremo, Mesa Roja y Alto Mando.**",
            "",
            "**Cómo usar el panel:**",
            "",
            "👤 Usa `/registrar-id` para agregar miembros al registro.",
            "🔗 Usa `/invitacion` para registrar quién invitó a quién.",
            "⛔ Usa `/blacklist` para registrar usuarios vetados.",
            "📌 Usa `/pendiente` para crear tareas internas.",
            "📡 Usa `/claves-radio` para publicar la tabla de claves.",
            "",
            "**Cualquier mal uso será sancionado internamente.**",
          ].join("\n")
        )
        .setColor(config.colors.darkRed || 0x4a3224)
        .setFooter({ text: "La Orden del Diablo | Panel interno" });

      await interaction.channel.send({ embeds: [embed] });

      return interaction.reply({
        content: "Panel de control publicado.",
        ephemeral: true,
      });
    }

    if (commandName === "claves-radio") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({
          content: "No tienes permiso para publicar claves.",
          ephemeral: true,
        });
      }

      const embed = new EmbedBuilder()
        .setTitle("📡 Claves de Radio | La Orden del Diablo")
        .setDescription(
          [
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
        .setColor(config.colors.gold || 0x6b4d37);

      await interaction.channel.send({ embeds: [embed] });

      return interaction.reply({
        content: "Tabla de claves publicada.",
        ephemeral: true,
      });
    }
    if (commandName === "lock") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const verifiedRole = findRole(interaction.guild, "✅ Verificado");

      if (!verifiedRole) {
        return interaction.reply({
          content: "No existe el rol ✅ Verificado.",
          ephemeral: true,
        });
      }

      await interaction.channel.permissionOverwrites.edit(verifiedRole.id, {
        SendMessages: false,
      });

      await sendLog(
        interaction.guild,
        "🔒 Canal bloqueado",
        `${interaction.user} bloqueó ${interaction.channel}.`,
        config.colors.darkRed
      );

      return interaction.reply("🔒 Canal bloqueado para miembros.");
    }

    if (commandName === "unlock") {
      if (!hasStaffPower(interaction.member)) {
        return interaction.reply({ content: "No tienes permiso.", ephemeral: true });
      }

      const verifiedRole = findRole(interaction.guild, "✅ Verificado");

      if (!verifiedRole) {
        return interaction.reply({
          content: "No existe el rol ✅ Verificado.",
          ephemeral: true,
        });
      }

      await interaction.channel.permissionOverwrites.edit(verifiedRole.id, {
        SendMessages: true,
      });

      await sendLog(
        interaction.guild,
        "🔓 Canal desbloqueado",
        `${interaction.user} desbloqueó ${interaction.channel}.`,
        config.colors.green
      );

      return interaction.reply("🔓 Canal desbloqueado para miembros.");
    }
  } catch (error) {
    console.error(error);

    if (!interaction.replied && !interaction.deferred) {
      return interaction.reply({
        content: "Ocurrió un error ejecutando esta acción.",
        ephemeral: true,
      });
    }
  }
});

client.login(process.env.DISCORD_TOKEN);