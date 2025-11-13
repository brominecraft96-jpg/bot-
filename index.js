import { Client, GatewayIntentBits, Events } from 'discord.js';
import { config } from './config.js';
import { registerSlashCommands } from './registerCommands.js';
import { addXP } from './systems/xpSystem.js';
import { logDeletedMessage, logEditedMessage, sendLogToChannel } from './systems/logger.js';
import { handleKick, handleBan, handleWarn, handleWarnings, handleBlacklist, checkBlacklist } from './commands/moderation.js';
import { handleCreateTicket, handleCloseTicket, handleTickets } from './commands/tickets.js';
import { handleRank, handleLeaderboard } from './commands/leveling.js';
import { handleBalance, handleGive, handleDaily } from './commands/economy.js';
import { handleWork, handleRob } from './commands/advanced_economy.js';
import { handleSpinCreate, handleSpin, handleSpinCancel } from './commands/spinwheel.js';
import { handleStats, handleServerInfo } from './commands/stats.js';
import { handleTempVoice, handleVoiceTime } from './commands/voice.js';
import { handleDM } from './commands/dm.js';
import { handleVoiceStateUpdate } from './systems/voiceManager.js';
import { checkSuspiciousActivity } from './systems/antiNuker.js';
import { logVoiceActivity, logRoleChange, logRoleCreate, logRoleDelete, logMemberLeave, logCommand } from './systems/proLogs.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration
  ]
});

client.once(Events.ClientReady, async () => {
  console.log(`✅ Bot is online as ${client.user.tag}`);
  console.log(`📊 Serving ${client.guilds.cache.size} server(s)`);
  console.log(`🎮 Prefix: ${config.prefix}`);
  console.log(`🔀 Slash commands supported!`);
  
  const token = process.env.DISCORD_BOT_TOKEN;
  await registerSlashCommands(token, client.user.id);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  await logCommand(interaction);

  try {
    switch (interaction.commandName) {
      case 'kick':
        await handleKickSlash(interaction);
        break;
      case 'ban':
        await handleBanSlash(interaction);
        break;
      case 'warn':
        await handleWarnSlash(interaction);
        break;
      case 'warnings':
        await handleWarningsSlash(interaction);
        break;
      case 'blacklist':
        await handleBlacklistSlash(interaction);
        break;
      case 'ticket':
        await handleCreateTicketSlash(interaction);
        break;
      case 'closeticket':
        await handleCloseTicketSlash(interaction);
        break;
      case 'tickets':
        await handleTicketsSlash(interaction);
        break;
      case 'rank':
      case 'level':
        await handleRankSlash(interaction);
        break;
      case 'leaderboard':
        await handleLeaderboardSlash(interaction);
        break;
      case 'balance':
        await handleBalanceSlash(interaction);
        break;
      case 'give':
        await handleGiveSlash(interaction);
        break;
      case 'daily':
        await handleDailySlash(interaction);
        break;
      case 'work':
        await handleWork(interaction);
        break;
      case 'rob':
        await handleRob(interaction);
        break;
      case 'spincreate':
        await handleSpinCreateSlash(interaction);
        break;
      case 'spin':
        await handleSpinSlash(interaction);
        break;
      case 'spincancel':
        await handleSpinCancelSlash(interaction);
        break;
      case 'stats':
        await handleStatsSlash(interaction);
        break;
      case 'serverinfo':
        await handleServerInfoSlash(interaction);
        break;
      case 'dm':
        await handleDM(interaction);
        break;
      case 'tempvoice':
        await handleTempVoice(interaction);
        break;
      case 'voicetime':
        await handleVoiceTime(interaction);
        break;
      case 'help':
        await handleHelp(interaction);
        break;
      default:
        await interaction.reply({ content: '❌ Unknown command', ephemeral: true });
    }
  } catch (error) {
    console.error(`Slash command error (${interaction.commandName}):`, error);
    const errorMessage = '❌ An error occurred while executing that command.';
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: errorMessage, ephemeral: true }).catch(() => {});
    } else {
      await interaction.reply({ content: errorMessage, ephemeral: true }).catch(() => {});
    }
  }
});

async function handleKickSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const reason = interaction.options.getString('reason') || 'No reason provided';
  const member = await interaction.guild.members.fetch(user.id);
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: new Map([[member.id, member]]) },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleKick(message, [user.id, reason]);
}

async function handleBanSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const reason = interaction.options.getString('reason') || 'No reason provided';
  const member = await interaction.guild.members.fetch(user.id);
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: new Map([[member.id, member]]) },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleBan(message, [user.id, reason]);
}

async function handleWarnSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const reason = interaction.options.getString('reason');
  const member = await interaction.guild.members.fetch(user.id);
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    author: interaction.user,
    mentions: { members: new Map([[member.id, member]]) },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleWarn(message, [user.id, reason]);
}

async function handleWarningsSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const member = user ? await interaction.guild.members.fetch(user.id) : interaction.member;
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: user ? new Map([[member.id, member]]) : new Map() },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleWarnings(message, []);
}

async function handleBlacklistSlash(interaction) {
  await interaction.deferReply();
  
  const action = interaction.options.getString('action');
  const word = interaction.options.getString('word') || '';
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleBlacklist(message, [action, word]);
}

async function handleCreateTicketSlash(interaction) {
  await interaction.deferReply();
  
  const reason = interaction.options.getString('reason') || '';
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    client: interaction.client,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleCreateTicket(message, reason.split(' '));
}

async function handleRankSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const member = user ? await interaction.guild.members.fetch(user.id) : interaction.member;
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: user ? new Map([[member.id, member]]) : new Map() },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId
  };
  
  await handleRank(message, []);
}

async function handleBalanceSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const member = user ? await interaction.guild.members.fetch(user.id) : interaction.member;
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: user ? new Map([[member.id, member]]) : new Map() },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId
  };
  
  await handleBalance(message, []);
}

async function handleGiveSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const amount = interaction.options.getInteger('amount');
  const member = await interaction.guild.members.fetch(user.id);
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    member: interaction.member,
    mentions: { members: new Map([[member.id, member]]) },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleGive(message, [user.id, amount.toString()]);
}

async function handleSpinCreateSlash(interaction) {
  await interaction.deferReply();
  
  const description = interaction.options.getString('description') || '';
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    channelId: interaction.channelId,
    guild: interaction.guild,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleSpinCreate(message, description.split(' '));
}

async function handleStatsSlash(interaction) {
  await interaction.deferReply();
  
  const user = interaction.options.getUser('user');
  const member = user ? await interaction.guild.members.fetch(user.id) : interaction.member;
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    mentions: { members: user ? new Map([[member.id, member]]) : new Map() },
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId
  };
  
  await handleStats(message, []);
}

async function handleLeaderboardSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId
  };
  
  await handleLeaderboard(message, []);
}

async function handleDailySlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleDaily(message, []);
}

async function handleCloseTicketSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    member: interaction.member,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    channelId: interaction.channelId,
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleCloseTicket(message, []);
}

async function handleTicketsSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    member: interaction.member,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleTickets(message, []);
}

async function handleSpinSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    channelId: interaction.channelId,
    guild: interaction.guild,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleSpin(message, []);
}

async function handleSpinCancelSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    author: interaction.user,
    member: interaction.member,
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    channelId: interaction.channelId,
    guild: interaction.guild,
    guildId: interaction.guildId,
    reply: async (content) => {
      if (firstReply) {
        firstReply = false;
        return interaction.editReply(typeof content === 'string' ? { content } : content);
      }
      return interaction.followUp(typeof content === 'string' ? { content } : content);
    }
  };
  
  await handleSpinCancel(message, []);
}

async function handleServerInfoSlash(interaction) {
  await interaction.deferReply();
  
  let firstReply = true;
  const message = {
    channel: {
      send: async (content) => {
        if (firstReply) {
          firstReply = false;
          return interaction.editReply(content);
        }
        return interaction.followUp(content);
      }
    },
    guild: interaction.guild
  };
  
  await handleServerInfo(message, []);
}

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  if (checkBlacklist(message)) {
    try {
      await message.delete();
      const warning = await message.channel.send(`⚠️ ${message.author}, that word is blacklisted!`);
      setTimeout(() => warning.delete().catch(() => {}), 3000);
      return;
    } catch (error) {
      console.error('Error deleting blacklisted message:', error);
    }
  }

  const xpResult = addXP(message.author.id, message.guildId);
  if (xpResult && xpResult.levelUp) {
    const levelUpMsg = await message.channel.send(
      `🎉 Congratulations ${message.author}! You leveled up to **Level ${xpResult.newLevel}**!`
    );
    setTimeout(() => levelUpMsg.delete().catch(() => {}), 5000);
  }

  if (!message.content.startsWith(config.prefix)) return;

  const args = message.content.slice(config.prefix.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  try {
    switch (command) {
      case 'kick':
        await handleKick(message, args);
        break;
      case 'ban':
        await handleBan(message, args);
        break;
      case 'warn':
        await handleWarn(message, args);
        break;
      case 'warnings':
        await handleWarnings(message, args);
        break;
      case 'blacklist':
        await handleBlacklist(message, args);
        break;
      case 'ticket':
      case 'createticket':
        await handleCreateTicket(message, args);
        break;
      case 'closeticket':
        await handleCloseTicket(message, args);
        break;
      case 'tickets':
        await handleTickets(message, args);
        break;
      case 'rank':
      case 'level':
        await handleRank(message, args);
        break;
      case 'leaderboard':
      case 'lb':
      case 'top':
        await handleLeaderboard(message, args);
        break;
      case 'balance':
      case 'bal':
      case 'coins':
        await handleBalance(message, args);
        break;
      case 'give':
      case 'pay':
        await handleGive(message, args);
        break;
      case 'daily':
        await handleDaily(message, args);
        break;
      case 'work':
        await message.reply('Please use the slash command `/work` for this feature.');
        break;
      case 'rob':
        await message.reply('Please use the slash command `/rob @user` for this feature.');
        break;
      case 'spincreate':
        await handleSpinCreate(message, args);
        break;
      case 'spin':
        await handleSpin(message, args);
        break;
      case 'spincancel':
        await handleSpinCancel(message, args);
        break;
      case 'stats':
      case 'userinfo':
        await handleStats(message, args);
        break;
      case 'serverinfo':
      case 'server':
        await handleServerInfo(message, args);
        break;
      case 'dm':
        await message.reply('Please use the slash command `/dm @user <message>` for this feature.');
        break;
      case 'tempvoice':
        await message.reply('Please use the slash command `/tempvoice` for this feature.');
        break;
      case 'voicetime':
        await message.reply('Please use the slash command `/voicetime` for this feature.');
        break;
      case 'help':
        await handleHelp(message);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error(`Error executing command ${command}:`, error);
    await message.reply('❌ An error occurred while executing that command.').catch(() => {});
  }
});

client.on(Events.MessageDelete, async (message) => {
  if (message.author?.bot) return;
  if (!message.guild) return;
  
  const logEntry = logDeletedMessage(message);
  await sendLogToChannel(message.guild, logEntry);
});

client.on(Events.MessageUpdate, async (oldMessage, newMessage) => {
  if (newMessage.author?.bot) return;
  if (!newMessage.guild) return;
  if (oldMessage.content === newMessage.content) return;
  
  const logEntry = logEditedMessage(oldMessage, newMessage);
  await sendLogToChannel(newMessage.guild, logEntry);
});

client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
  await handleVoiceStateUpdate(oldState, newState);
  await logVoiceActivity(oldState, newState);
});

client.on(Events.GuildMemberRemove, async (member) => {
  await logMemberLeave(member);
});

client.on(Events.GuildRoleCreate, async (role) => {
  await logRoleCreate(role);
});

client.on(Events.GuildRoleDelete, async (role) => {
  await logRoleDelete(role);
  await checkSuspiciousActivity(role.guild, null, 'roleDelete');
});

client.on(Events.GuildRoleUpdate, async (oldRole, newRole) => {
  await logRoleChange(oldRole, newRole);
});

client.on(Events.GuildBanAdd, async (ban) => {
  const auditLogs = await ban.guild.fetchAuditLogs({ type: 22, limit: 1 });
  const banLog = auditLogs.entries.first();
  if (banLog) {
    await checkSuspiciousActivity(ban.guild, banLog.executor, 'memberBan');
  }
});

client.on(Events.ChannelDelete, async (channel) => {
  const auditLogs = await channel.guild.fetchAuditLogs({ type: 12, limit: 1 });
  const deleteLog = auditLogs.entries.first();
  if (deleteLog) {
    await checkSuspiciousActivity(channel.guild, deleteLog.executor, 'channelDelete');
  }
});

async function handleHelp(messageOrInteraction) {
  const { EmbedBuilder } = await import('discord.js');
  
  const embed = new EmbedBuilder()
    .setColor(config.colors.info)
    .setTitle('🤖 Bot Commands')
    .setDescription(`**Prefix:** \`${config.prefix}\`\n**Slash Commands:** Use \`/\` for all commands!\n\nBoth prefix and slash commands work for most features.`)
    .addFields(
      {
        name: '⚔️ Moderation',
        value: '`/kick @user [reason]`\n`/ban @user [reason]`\n`/warn @user <reason>`\n`/warnings [@user]`\n`/blacklist <add|remove|list> [word]`\n`/dm @user <message>` - Send DM to member'
      },
      {
        name: '🎫 Tickets',
        value: '`/ticket [reason]`\n`/closeticket`\n`/tickets` - View all tickets'
      },
      {
        name: '📈 Leveling',
        value: '`/rank [@user]`\n`/level [@user]`\n`/leaderboard`'
      },
      {
        name: '💰 Economy',
        value: '`/balance [@user]`\n`/give @user <amount>`\n`/daily` - Daily reward\n`/work` - Work for coins\n`/rob @user` - Rob another member'
      },
      {
        name: '🎡 Spin Wheel',
        value: '`/spincreate [description]`\n`/spin` - Pick winner\n`/spincancel`'
      },
      {
        name: '🔊 Voice',
        value: '`/tempvoice setup` - Setup temp channels\n`/tempvoice info` - View setup\n`/voicetime [@user]` - Check voice time'
      },
      {
        name: '📊 Stats & Info',
        value: '`/stats [@user]`\n`/serverinfo`\n`/help`'
      }
    )
    .setFooter({ text: 'Gain XP by chatting! Auto-logging for messages, voice, roles, and more!' })
    .setTimestamp();
  
  if (messageOrInteraction.reply) {
    await messageOrInteraction.reply({ embeds: [embed] });
  } else {
    await messageOrInteraction.channel.send({ embeds: [embed] });
  }
}

async function startBot() {
  try {
    const token = process.env.DISCORD_BOT_TOKEN;
    
    if (!token) {
      console.error('❌ DISCORD_BOT_TOKEN not found in environment variables!');
      console.error('Please add your Discord bot token to Replit Secrets.');
      process.exit(1);
    }
    
    console.log('🔄 Logging in to Discord...');
    await client.login(token);
  } catch (error) {
    console.error('❌ Failed to start bot:', error);
    process.exit(1);
  }
}

startBot();
