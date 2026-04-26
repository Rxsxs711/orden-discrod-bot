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

const WELCOME_CHANNEL_NAME = "👋・bienvenida";

const STAFF_ROLES = [
  "👑 Don Supremo",
  "🔴 Mesa Roja",
  "🩸 Alto Mando",
];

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

function welcomePermissions(guild) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
      deny: [
        PermissionsBitField.Flags.SendMessages,
      ],
    },
  ];

  for (const roleName of STAFF_ROLES) {
    const role = findRole(guild, roleName);

    if (role) {
      overwrites.push({
        id: role.id,
        allow: [
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.ReadMessageHistory,
          PermissionsBitField.Flags.ManageMessages,
        ],
      });
    }
  }

  const botMember = guild.members.me;

  if (botMember) {
    overwrites.push({
      id: botMember.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.EmbedLinks,
        PermissionsBitField.Flags.AttachFiles,
      ],
    });
  }

  return overwrites;
}

function welcomeEmbed() {
  return new EmbedBuilder()
    .setColor(0x4a3224)
    .setTitle("BIENVENID@ A LA ORDEN")
    .setDescription(
      [
        "Bienvenido al Discord oficial de **La Orden del Diablo**.",
        "",
        "Aquí la jerarquía, la lealtad y la disciplina son la base de todo.",
        "",
        "**Canales importantes:**",
        "➤ `📜・reglamento` — lee las reglas oficiales.",
        "➤ `✅・verificacion` — acepta las reglas y obtén acceso.",
        "➤ `👑・jerarquia` — revisa la estructura de rangos.",
        "➤ `📕・manual` — consulta el funcionamiento interno.",
        "➤ `📡・claves` — aprende las claves de radio.",
        "",
        "**Primero lee. Después verifícate. Luego gana tu lugar.**",
      ].join("\n")
    )
    .setFooter({
      text: "La Orden del Diablo | Lealtad sobre miedo. Jerarquía sobre caos.",
    })
    .setTimestamp();
}

client.once("ready", async () => {
  try {
    console.log(`Bot conectado como ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.members.fetchMe();
    await guild.roles.fetch();
    await guild.channels.fetch();

    let entranceCategory =
      findCategory(guild, "🚪 ENTRADA") ||
      findCategory(guild, "📌 INFORMACIÓN");

    if (!entranceCategory) {
      entranceCategory = await guild.channels.create({
        name: "🚪 ENTRADA",
        type: ChannelType.GuildCategory,
        permissionOverwrites: welcomePermissions(guild),
      });

      console.log("Categoría creada: 🚪 ENTRADA");
    }

    let welcomeChannel = findChannel(guild, WELCOME_CHANNEL_NAME);

    if (!welcomeChannel) {
      welcomeChannel = await guild.channels.create({
        name: WELCOME_CHANNEL_NAME,
        type: ChannelType.GuildText,
        parent: entranceCategory.id,
        permissionOverwrites: welcomePermissions(guild),
      });

      console.log(`Canal creado: ${WELCOME_CHANNEL_NAME}`);
    } else {
      await welcomeChannel.permissionOverwrites.set(welcomePermissions(guild));
      console.log(`Canal ya existía, permisos actualizados: ${WELCOME_CHANNEL_NAME}`);
    }

    const messages = await welcomeChannel.messages.fetch({ limit: 10 }).catch(() => null);

    if (messages && messages.size > 0) {
      await welcomeChannel.bulkDelete(messages, true).catch(() => {});
    }

    await welcomeChannel.send({
      embeds: [welcomeEmbed()],
    });

    console.log("Canal de bienvenida listo.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);