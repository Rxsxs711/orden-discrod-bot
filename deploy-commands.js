require("dotenv").config();

const {
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const config = require("./config");

const roleChoices = config.assignableRoles.map((role) => ({
  name: role,
  value: role,
}));

const commands = [
  new SlashCommandBuilder()
    .setName("rangos")
    .setDescription("Muestra la jerarquía oficial del servidor."),

  new SlashCommandBuilder()
    .setName("manual")
    .setDescription("Muestra el manual de la organización."),

  new SlashCommandBuilder()
    .setName("radio")
    .setDescription("Muestra los códigos de radio."),

  new SlashCommandBuilder()
    .setName("postulacion")
    .setDescription("Muestra el formato de postulación."),

  new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Crea un ticket privado con el staff."),

  new SlashCommandBuilder()
    .setName("panel-ticket")
    .setDescription("Publica el panel de tickets.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("cerrar-ticket")
    .setDescription("Cierra el ticket actual.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("add-ticket")
    .setDescription("Agrega un usuario al ticket actual.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a agregar").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("remove-ticket")
    .setDescription("Quita un usuario del ticket actual.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a quitar").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("rename-ticket")
    .setDescription("Renombra el ticket actual.")
    .addStringOption((option) =>
      option.setName("nombre").setDescription("Nuevo nombre del ticket").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("anunciar")
    .setDescription("Envía un anuncio oficial.")
    .addStringOption((option) =>
      option.setName("mensaje").setDescription("Mensaje del anuncio").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("decir")
    .setDescription("Hace que el bot envíe un mensaje simple.")
    .addStringOption((option) =>
      option.setName("mensaje").setDescription("Mensaje que enviará el bot").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Crea un mensaje elegante en embed.")
    .addStringOption((option) =>
      option.setName("titulo").setDescription("Título del embed").setRequired(true)
    )
    .addStringOption((option) =>
      option.setName("mensaje").setDescription("Contenido del embed").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("limpiar")
    .setDescription("Borra mensajes del canal actual.")
    .addIntegerOption((option) =>
      option.setName("cantidad").setDescription("Máximo 100 mensajes").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("rango")
    .setDescription("Asigna o quita rangos permitidos.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario objetivo").setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("rol")
        .setDescription("Rol que quieres asignar o quitar")
        .setRequired(true)
        .addChoices(...roleChoices)
    )
    .addStringOption((option) =>
      option
        .setName("accion")
        .setDescription("Asignar o quitar")
        .setRequired(true)
        .addChoices(
          { name: "Asignar", value: "asignar" },
          { name: "Quitar", value: "quitar" }
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("ascender")
    .setDescription("Registra y aplica un ascenso.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario ascendido").setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("rango")
        .setDescription("Nuevo rango")
        .setRequired(true)
        .addChoices(...roleChoices)
    )
    .addStringOption((option) =>
      option.setName("motivo").setDescription("Motivo del ascenso").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("degradar")
    .setDescription("Registra y aplica una degradación.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario degradado").setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("rango")
        .setDescription("Nuevo rango")
        .setRequired(true)
        .addChoices(...roleChoices)
    )
    .addStringOption((option) =>
      option.setName("motivo").setDescription("Motivo de la degradación").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Advierte a un usuario.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario advertido").setRequired(true)
    )
    .addStringOption((option) =>
      option.setName("motivo").setDescription("Motivo del warn").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("Muestra las advertencias de un usuario.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a revisar").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("clear-warns")
    .setDescription("Limpia las advertencias de un usuario.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a limpiar").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("sancion")
    .setDescription("Registra una sanción interna.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario sancionado").setRequired(true)
    )
    .addStringOption((option) =>
      option.setName("motivo").setDescription("Motivo de la sanción").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("verificar")
    .setDescription("Verifica manualmente a un usuario.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a verificar").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Muestra información de un usuario.")
    .addUserOption((option) =>
      option.setName("usuario").setDescription("Usuario a revisar").setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("panel-reglas")
    .setDescription("Publica el panel de reglas.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("panel-rangos")
    .setDescription("Publica el panel de rangos.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("panel-manual")
    .setDescription("Publica el panel del manual.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("panel-radio")
    .setDescription("Publica el panel de códigos de radio.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("lock")
    .setDescription("Bloquea el canal actual para miembros.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("unlock")
    .setDescription("Desbloquea el canal actual para miembros.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
      new SlashCommandBuilder()
    .setName("status-bot")
    .setDescription("Muestra el estado actual del bot."),

  new SlashCommandBuilder()
    .setName("backup-info")
    .setDescription("Muestra qué archivos se deben respaldar."),

  new SlashCommandBuilder()
    .setName("expediente")
    .setDescription("Registra una observación en expedientes.")
    .addUserOption((option) =>
      option
        .setName("usuario")
        .setDescription("Usuario del expediente")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("observacion")
        .setDescription("Observación interna")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
      new SlashCommandBuilder()
    .setName("blacklist")
    .setDescription("Registra un usuario en lista negra.")
    .addUserOption((option) =>
      option
        .setName("usuario")
        .setDescription("Usuario a registrar")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("motivo")
        .setDescription("Motivo de la lista negra")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("puede_volver")
        .setDescription("¿Puede volver?")
        .setRequired(true)
        .addChoices(
          { name: "Sí", value: "Sí" },
          { name: "No", value: "No" },
          { name: "Solo con autorización", value: "Solo con autorización" }
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("invitacion")
    .setDescription("Registra una invitación.")
    .addUserOption((option) =>
      option
        .setName("invitado")
        .setDescription("Usuario invitado")
        .setRequired(true)
    )
    .addUserOption((option) =>
      option
        .setName("invitado_por")
        .setDescription("Quién lo invitó")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("estado")
        .setDescription("Estado de la invitación")
        .setRequired(true)
        .addChoices(
          { name: "En prueba", value: "En prueba" },
          { name: "Aceptado", value: "Aceptado" },
          { name: "Rechazado", value: "Rechazado" }
        )
    )
    .addStringOption((option) =>
      option
        .setName("observacion")
        .setDescription("Observación")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("registrar-id")
    .setDescription("Registra ID y datos de un miembro.")
    .addUserOption((option) =>
      option
        .setName("usuario")
        .setDescription("Usuario a registrar")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("nombre_ic")
        .setDescription("Nombre IC")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("rango")
        .setDescription("Rango actual")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("pendiente")
    .setDescription("Registra un pendiente interno.")
    .addStringOption((option) =>
      option
        .setName("pendiente")
        .setDescription("Descripción del pendiente")
        .setRequired(true)
    )
    .addUserOption((option) =>
      option
        .setName("responsable")
        .setDescription("Responsable del pendiente")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("prioridad")
        .setDescription("Prioridad")
        .setRequired(true)
        .addChoices(
          { name: "Baja", value: "Baja" },
          { name: "Media", value: "Media" },
          { name: "Alta", value: "Alta" }
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("panel-control")
    .setDescription("Publica el panel de control interno.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("claves-radio")
    .setDescription("Publica la tabla de claves de radio.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
].map((command) => command.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log("Registrando comandos slash...");

    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );

    console.log("Comandos registrados correctamente.");
  } catch (error) {
    console.error(error);
  }
})();