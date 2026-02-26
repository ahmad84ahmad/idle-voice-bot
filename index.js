require("dotenv").config();

const http = require("http");
const { Client, GatewayIntentBits } = require("discord.js");
const {
  joinVoiceChannel,
  getVoiceConnection,
  entersState,
  VoiceConnectionStatus,
} = require("@discordjs/voice");

/* =========================
   Keep Alive HTTP Server
   ========================= */
http
  .createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Bot is running");
  })
  .listen(process.env.PORT || 3000);

/* =========================
   Discord Client
   ========================= */
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

async function connectTo(voiceChannel) {
  const connection = joinVoiceChannel({
    channelId: voiceChannel.id,
    guildId: voiceChannel.guild.id,
    adapterCreator: voiceChannel.guild.voiceAdapterCreator,
    selfDeaf: true,
  });

  await entersState(connection, VoiceConnectionStatus.Ready, 15_000);
  return connection;
}

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "join") {
      const ch = interaction.options.getChannel("channel", true);
      await interaction.deferReply({ ephemeral: true });
      await connectTo(ch);
      return interaction.editReply(`✅ دخلت الروم: **${ch.name}** وبقعد متصل.`);
    }

    if (interaction.commandName === "stay") {
      const voice = interaction.member?.voice?.channel;
      if (!voice)
        return interaction.reply({
          content: "❌ لازم تكون داخل روم صوتي.",
          ephemeral: true,
        });

      await interaction.deferReply({ ephemeral: true });
      await connectTo(voice);
      return interaction.editReply(
        `✅ دخلت معك روم: **${voice.name}** وبقعد متصل.`
      );
    }

    if (interaction.commandName === "leave") {
      const conn = getVoiceConnection(interaction.guildId);
      if (!conn)
        return interaction.reply({
          content: "ℹ️ أنا مو داخل روم.",
          ephemeral: true,
        });

      conn.destroy();
      return interaction.reply({
        content: "✅ طلعت من الروم.",
        ephemeral: true,
      });
    }
  } catch (e) {
    console.error(e);
    if (interaction.deferred || interaction.replied)
      return interaction.editReply("❌ صار خطأ.");
    return interaction.reply({ content: "❌ صار خطأ.", ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);