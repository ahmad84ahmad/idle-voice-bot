require("dotenv").config();
const { REST, Routes, SlashCommandBuilder, ChannelType } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("join")
    .setDescription("خلّ البوت يدخل روم صوتي محدد")
    .addChannelOption(opt =>
      opt.setName("channel")
        .setDescription("اختَر روم صوتي")
        .addChannelTypes(ChannelType.GuildVoice)
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName("stay")
    .setDescription("خلّ البوت يدخل نفس رومك الصوتي الحالي ويقعد"),
  new SlashCommandBuilder()
    .setName("leave")
    .setDescription("خلّ البوت يطلع من الروم الصوتي")
].map(c => c.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
    { body: commands }
  );
  console.log("✅ Slash commands deployed");
})();