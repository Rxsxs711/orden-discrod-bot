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

async function sendEmbed(guild, channelName, embed) {
  const channel = findChannel(guild, channelName);

  if (!channel || !channel.isTextBased()) {
    console.log(`No encontré el canal: ${channelName}`);
    return;
  }

  await channel.send({ embeds: [embed] });
  console.log(`Mensaje enviado en: ${channelName}`);
}

client.once("ready", async () => {
  try {
    console.log(`Bot conectado como ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.channels.fetch();

    await sendEmbed(
      guild,
      "📜・reglamento",
      new EmbedBuilder()
        .setTitle("📜 REGLAMENTO OFICIAL")
        .setDescription(
          [
            "Al formar parte de **La Orden del Diablo** aceptas seguir las normas internas del servidor. La organización funciona bajo jerarquía, disciplina y respeto.",
            "",
            "**1.** Respeta la jerarquía en todo momento.",
            "**2.** No filtres información interna del servidor.",
            "**3.** No hagas spam, flood ni menciones masivas sin autorización.",
            "**4.** No publiques contenido que rompa las normas de Discord.",
            "**5.** Todo conflicto debe reportarse con evidencia.",
            "**6.** No muevas miembros a canales privados sin autorización.",
            "**7.** No uses canales de mando si no perteneces a ese rango.",
            "**8.** Los ascensos se ganan por actividad, respeto, lealtad y disciplina.",
            "**9.** Las sanciones serán decididas por Alto Mando, Mesa Roja o Don Supremo.",
            "**10.** Al verificarte aceptas las reglas y el funcionamiento interno del servidor.",
            "",
            "**La ignorancia de las reglas no evita una sanción.**",
          ].join("\n")
        )
        .setColor(0x7a0000)
        .setFooter({ text: "La Orden del Diablo | Reglamento Interno" })
    );

    await sendEmbed(
      guild,
      "✅・verificacion",
      new EmbedBuilder()
        .setTitle("✅ VERIFICACIÓN OBLIGATORIA")
        .setDescription(
          [
            "Antes de entrar al servidor debes leer el reglamento completo.",
            "",
            "Al presionar el botón de verificación confirmas que aceptas:",
            "",
            "• Respetar la jerarquía.",
            "• Mantener discreción sobre asuntos internos.",
            "• No filtrar información del servidor.",
            "• Cumplir las reglas de rol y convivencia.",
            "• Aceptar sanciones si rompes el reglamento.",
            "",
            "**Presiona el botón para recibir el rol `✅ Verificado` y acceder al servidor.**",
            "",
            "Si el botón no funciona, avisa a un miembro del Alto Mando.",
          ].join("\n")
        )
        .setColor(0x1f8b4c)
        .setFooter({ text: "Lee, acepta y entra bajo las reglas de la Orden." })
    );

    await sendEmbed(
      guild,
      "👑・jerarquia",
      new EmbedBuilder()
        .setTitle("👑 JERARQUÍA OFICIAL")
        .setDescription(
          [
            "**👑 Don Supremo**",
            "Máxima autoridad de la organización. Control total del servidor, decisiones, rangos y estructura.",
            "",
            "**🔴 Mesa Roja**",
            "Consejo principal. Administra decisiones internas, sanciones, ascensos y asuntos privados.",
            "",
            "**🩸 Alto Mando**",
            "Coordina miembros, operaciones, reportes y disciplina general.",
            "",
            "**⚔️ Sicario**",
            "Miembro activo con experiencia, participación y respeto dentro de la orden.",
            "",
            "**🕯️ Iniciado**",
            "Nuevo miembro en observación. Debe ganarse confianza, rango y permanencia.",
            "",
            "**✅ Verificado**",
            "Usuario que aceptó reglas y obtuvo acceso al servidor.",
          ].join("\n")
        )
        .setColor(0xb00000)
        .setFooter({ text: "La jerarquía se respeta. Los rangos se ganan." })
    );

    await sendEmbed(
      guild,
      "📕・manual",
      new EmbedBuilder()
        .setTitle("📕 MANUAL INTERNO")
        .setDescription(
          [
            "La Orden funciona bajo tres principios principales:",
            "",
            "**1. Jerarquía**",
            "Cada rango tiene autoridad, responsabilidad y límites. Las órdenes deben seguirse por el canal correcto.",
            "",
            "**2. Lealtad**",
            "La información interna no se comparte fuera del servidor. La confianza se gana con acciones, no con palabras.",
            "",
            "**3. Disciplina**",
            "El comportamiento dentro del servidor representa a toda la organización. Cada miembro debe cuidar su actitud, comunicación y participación.",
            "",
            "**ASCENSOS**",
            "Los ascensos se otorgan por:",
            "• Actividad.",
            "• Respeto.",
            "• Lealtad.",
            "• Participación.",
            "• Confianza.",
            "• Apoyo al grupo.",
            "",
            "**SANCIONES**",
            "Las sanciones pueden aplicarse por:",
            "• Faltas de respeto.",
            "• Filtraciones.",
            "• Abuso de permisos.",
            "• Conflictos innecesarios.",
            "• Desobedecer órdenes internas.",
            "• Mal uso de canales o voz privada.",
          ].join("\n")
        )
        .setColor(0x7a0000)
        .setFooter({ text: "La Orden del Diablo | Manual de conducta" })
    );

    await sendEmbed(
      guild,
      "🩸・codigo-radio",
      new EmbedBuilder()
        .setTitle("🩸 CÓDIGO DE RADIO")
        .setDescription(
          [
            "**Clave 1:** Reunión",
            "**Clave 2:** Silencio",
            "**Clave 3:** Movimiento",
            "**Clave 4:** Apoyo",
            "**Clave 5:** Retirada",
            "**Clave 6:** Zona caliente",
            "**Clave 7:** Esperar orden",
            "**Clave 8:** Cambio de canal",
            "",
            "**Usa claves cortas. No llenes radio con información innecesaria.**",
          ].join("\n")
        )
        .setColor(0x8b0000)
        .setFooter({ text: "Comunicación breve, clara y directa." })
    );

    await sendEmbed(
      guild,
      "📝・postulaciones",
      new EmbedBuilder()
        .setTitle("📝 FORMATO DE POSTULACIÓN")
        .setDescription(
          [
            "Copia y llena este formato:",
            "",
            "**Nombre IC:**",
            "**Edad IC:**",
            "**Experiencia en rol:**",
            "**Disponibilidad:**",
            "**¿Quién te invitó?:**",
            "**¿Por qué quieres entrar?:**",
            "**¿Qué puedes aportar?:**",
            "**¿Aceptas respetar la jerarquía?:**",
            "",
            "**Las postulaciones incompletas pueden ser ignoradas.**",
          ].join("\n")
        )
        .setColor(0xd4af37)
        .setFooter({ text: "Postula con seriedad. No se aceptan bromas." })
    );

    await sendEmbed(
      guild,
      "🎫・tickets",
      new EmbedBuilder()
        .setTitle("🎫 SOPORTE Y CONTROL")
        .setDescription(
          [
            "Usa tickets para:",
            "",
            "• Dudas internas.",
            "• Reportes.",
            "• Problemas con miembros.",
            "• Postulaciones especiales.",
            "• Solicitudes privadas.",
            "• Asuntos de Mesa Roja o Alto Mando.",
            "",
            "**No abras tickets de broma. El mal uso puede terminar en sanción.**",
            "",
            "Usa `/ticket` o el botón del panel de tickets para abrir uno.",
          ].join("\n")
        )
        .setColor(0xd4af37)
        .setFooter({ text: "La Orden del Diablo | Sistema de soporte" })
    );

    await sendEmbed(
      guild,
      "📢・anuncios",
      new EmbedBuilder()
        .setTitle("📢 ANUNCIOS OFICIALES")
        .setDescription(
          [
            "Este canal será usado para comunicados importantes de la organización.",
            "",
            "Aquí se publicarán:",
            "• Reuniones.",
            "• Ascensos.",
            "• Cambios internos.",
            "• Limpiezas de miembros.",
            "• Avisos de Mesa Roja.",
            "• Decisiones del Don Supremo.",
            "",
            "**Todo anuncio publicado aquí debe ser tomado en serio.**",
          ].join("\n")
        )
        .setColor(0xb00000)
        .setFooter({ text: "Solo comunicados oficiales." })
    );

    await sendEmbed(
      guild,
      "📋・solicitudes",
      new EmbedBuilder()
        .setTitle("📋 SOLICITUDES")
        .setDescription(
          [
            "Usa este canal para solicitudes internas que no requieran ticket privado.",
            "",
            "Puedes solicitar:",
            "• Revisión de rango.",
            "• Revisión de actividad.",
            "• Permiso para reunión.",
            "• Corrección de rol.",
            "• Apoyo de Alto Mando.",
            "",
            "**Sé claro y directo. Las solicitudes incompletas pueden ser ignoradas.**",
          ].join("\n")
        )
        .setColor(0x2f3136)
    );

    await sendEmbed(
      guild,
      "📸・evidencias",
      new EmbedBuilder()
        .setTitle("📸 EVIDENCIAS")
        .setDescription(
          [
            "Este canal es para guardar pruebas, capturas o información útil para reportes internos.",
            "",
            "Cuando subas evidencia, incluye:",
            "• Nombre del involucrado.",
            "• Fecha aproximada.",
            "• Contexto breve.",
            "• Captura, video o prueba.",
            "",
            "**No subas evidencia falsa. Eso puede terminar en sanción.**",
          ].join("\n")
        )
        .setColor(0x2f3136)
    );

    await sendEmbed(
      guild,
      "⚠️・reportes",
      new EmbedBuilder()
        .setTitle("⚠️ REPORTES")
        .setDescription(
          [
            "Usa este canal para reportar problemas con miembros o situaciones internas.",
            "",
            "Formato recomendado:",
            "",
            "**Usuario reportado:**",
            "**Motivo:**",
            "**Evidencia:**",
            "**Contexto:**",
            "",
            "**Todo reporte debe tener pruebas o una explicación clara.**",
          ].join("\n")
        )
        .setColor(0x8b0000)
    );

    await sendEmbed(
      guild,
      "💬・chat-general",
      new EmbedBuilder()
        .setTitle("💬 CHAT GENERAL")
        .setDescription(
          [
            "Canal general para convivencia entre miembros.",
            "",
            "Mantén el respeto, evita spam y no publiques información sensible.",
            "",
            "**La jerarquía también se respeta fuera del rol.**",
          ].join("\n")
        )
        .setColor(0x2f3136)
    );

    await sendEmbed(
      guild,
      "🎭・rol",
      new EmbedBuilder()
        .setTitle("🎭 CANAL DE ROL")
        .setDescription(
          [
            "Canal dedicado a coordinación y temas relacionados con rol.",
            "",
            "Úsalo para:",
            "• Coordinar escenas.",
            "• Avisar disponibilidad.",
            "• Organizar reuniones IC.",
            "• Consultar temas de interpretación.",
            "",
            "**Mantén coherencia con el rol y evita romper ambiente innecesariamente.**",
          ].join("\n")
        )
        .setColor(0x7a0000)
    );

    await sendEmbed(
      guild,
      "📋・control-miembros",
      new EmbedBuilder()
        .setTitle("📋 CONTROL DE MIEMBROS")
        .setDescription(
          [
            "Canal interno para seguimiento de miembros.",
            "",
            "Aquí Alto Mando puede registrar:",
            "• Actividad.",
            "• Comportamiento.",
            "• Posibles ascensos.",
            "• Posibles sanciones.",
            "• Observaciones internas.",
            "",
            "**Este canal es privado y no debe filtrarse.**",
          ].join("\n")
        )
        .setColor(0x7a0000)
    );

    await sendEmbed(
      guild,
      "📊・actividad",
      new EmbedBuilder()
        .setTitle("📊 ACTIVIDAD")
        .setDescription(
          [
            "Canal para revisar actividad, asistencia y participación de miembros.",
            "",
            "Se puede usar para:",
            "• Control de asistencia.",
            "• Registro de participación.",
            "• Evaluación de ascensos.",
            "• Limpieza de inactivos.",
            "",
            "**La actividad constante puede influir en ascensos.**",
          ].join("\n")
        )
        .setColor(0xd4af37)
    );

    await sendEmbed(
      guild,
      "⚠️・reportes-staff",
      new EmbedBuilder()
        .setTitle("⚠️ REPORTES DE STAFF")
        .setDescription(
          [
            "Canal privado para reportes revisados por Alto Mando.",
            "",
            "Aquí se manejan asuntos delicados, conflictos internos y revisiones importantes.",
            "",
            "**Todo lo publicado aquí es confidencial.**",
          ].join("\n")
        )
        .setColor(0x8b0000)
    );

    await sendEmbed(
      guild,
      "🧠・decisiones",
      new EmbedBuilder()
        .setTitle("🧠 DECISIONES DE MESA ROJA")
        .setDescription(
          [
            "Canal exclusivo para decisiones internas de alto nivel.",
            "",
            "Aquí se tratan:",
            "• Ascensos importantes.",
            "• Expulsiones.",
            "• Cambios de estructura.",
            "• Alianzas o conflictos.",
            "• Sanciones graves.",
            "",
            "**Nada de este canal debe salir de Mesa Roja.**",
          ].join("\n")
        )
        .setColor(0xb00000)
    );

    await sendEmbed(
      guild,
      "⚖️・sanciones",
      new EmbedBuilder()
        .setTitle("⚖️ SANCIONES")
        .setDescription(
          [
            "Canal para registrar sanciones oficiales.",
            "",
            "Las sanciones pueden aplicarse por:",
            "• Romper reglas.",
            "• Faltas de respeto.",
            "• Filtrar información.",
            "• Abusar de permisos.",
            "• Crear conflictos innecesarios.",
            "",
            "Usa `/sancion`, `/warn` o `/warnings` para control interno.",
          ].join("\n")
        )
        .setColor(0x7a0000)
    );

    await sendEmbed(
      guild,
      "🔒・archivo-secreto",
      new EmbedBuilder()
        .setTitle("🔒 ARCHIVO SECRETO")
        .setDescription(
          [
            "Canal reservado para información confidencial.",
            "",
            "Puede usarse para:",
            "• Registros importantes.",
            "• Acuerdos internos.",
            "• Información delicada.",
            "• Historial de decisiones.",
            "",
            "**Acceso limitado. Filtrar contenido de aquí es falta grave.**",
          ].join("\n")
        )
        .setColor(0x050505)
    );

    await sendEmbed(
      guild,
      "📜・registro-interno",
      new EmbedBuilder()
        .setTitle("📜 REGISTRO INTERNO")
        .setDescription(
          [
            "Canal para dejar constancia de movimientos importantes.",
            "",
            "Aquí se registran:",
            "• Ascensos.",
            "• Degradaciones.",
            "• Cambios de rango.",
            "• Decisiones internas.",
            "• Movimientos autorizados.",
            "",
            "Usa `/ascender` y `/degradar` para registrar cambios de forma ordenada.",
          ].join("\n")
        )
        .setColor(0xd4af37)
    );

    await sendEmbed(
      guild,
      "📜・logs",
      new EmbedBuilder()
        .setTitle("📜 LOGS DEL BOT")
        .setDescription(
          [
            "Este canal registra acciones automáticas del bot.",
            "",
            "Puede mostrar:",
            "• Verificaciones.",
            "• Tickets abiertos.",
            "• Tickets cerrados.",
            "• Rangos asignados.",
            "• Warnings.",
            "• Canales bloqueados.",
            "• Anuncios enviados.",
            "",
            "**No borres este canal si quieres mantener control interno.**",
          ].join("\n")
        )
        .setColor(0x2f3136)
    );

    await sendEmbed(
      guild,
      "🚪・entradas-salidas",
      new EmbedBuilder()
        .setTitle("🚪 ENTRADAS Y SALIDAS")
        .setDescription(
          [
            "Este canal registra cuando alguien entra o sale del servidor.",
            "",
            "Sirve para mantener control de nuevos miembros e inactividad.",
            "",
            "**Los miembros nuevos deben leer reglas y verificarse antes de acceder al servidor completo.**",
          ].join("\n")
        )
        .setColor(0x1f8b4c)
    );

    console.log("Todos los textos fueron enviados correctamente.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);