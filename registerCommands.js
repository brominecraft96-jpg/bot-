import { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

const commands = [
  new SlashCommandBuilder().setName('kick').setDescription('Kick a member from the server')
    .addUserOption(option => option.setName('user').setDescription('The member to kick').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for the kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  
  new SlashCommandBuilder().setName('ban').setDescription('Ban a member from the server')
    .addUserOption(option => option.setName('user').setDescription('The member to ban').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for the ban'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  
  new SlashCommandBuilder().setName('warn').setDescription('Warn a member')
    .addUserOption(option => option.setName('user').setDescription('The member to warn').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for the warning').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  
  new SlashCommandBuilder().setName('warnings').setDescription('View warnings for a member')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('blacklist').setDescription('Manage blacklisted words')
    .addStringOption(option => option.setName('action').setDescription('Action to perform').setRequired(true)
      .addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' }, { name: 'List', value: 'list' }))
    .addStringOption(option => option.setName('word').setDescription('The word to add/remove'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  
  new SlashCommandBuilder().setName('ticket').setDescription('Create a support ticket')
    .addStringOption(option => option.setName('reason').setDescription('Reason for the ticket')),
  
  new SlashCommandBuilder().setName('closeticket').setDescription('Close the current ticket'),
  
  new SlashCommandBuilder().setName('tickets').setDescription('View all tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  
  new SlashCommandBuilder().setName('rank').setDescription('View XP and level')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('level').setDescription('View XP and level')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('leaderboard').setDescription('View the XP leaderboard'),
  
  new SlashCommandBuilder().setName('balance').setDescription('Check coin balance')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('give').setDescription('Give coins to another member')
    .addUserOption(option => option.setName('user').setDescription('The member to give coins to').setRequired(true))
    .addIntegerOption(option => option.setName('amount').setDescription('Amount of coins').setRequired(true).setMinValue(1)),
  
  new SlashCommandBuilder().setName('daily').setDescription('Claim your daily reward'),
  
  new SlashCommandBuilder().setName('work').setDescription('Work to earn coins'),
  
  new SlashCommandBuilder().setName('rob').setDescription('Attempt to rob another member')
    .addUserOption(option => option.setName('user').setDescription('The member to rob').setRequired(true)),
  
  new SlashCommandBuilder().setName('spincreate').setDescription('Create a reaction giveaway')
    .addStringOption(option => option.setName('description').setDescription('Giveaway description')),
  
  new SlashCommandBuilder().setName('spin').setDescription('Pick a random winner from the spin wheel'),
  
  new SlashCommandBuilder().setName('spincancel').setDescription('Cancel the current spin wheel'),
  
  new SlashCommandBuilder().setName('stats').setDescription('View member statistics')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('serverinfo').setDescription('View server information'),
  
  new SlashCommandBuilder().setName('dm').setDescription('Send a DM to a member')
    .addUserOption(option => option.setName('user').setDescription('The member to DM').setRequired(true))
    .addStringOption(option => option.setName('message').setDescription('The message to send').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  
  new SlashCommandBuilder().setName('tempvoice').setDescription('Manage temporary voice channels')
    .addStringOption(option => option.setName('action').setDescription('Action to perform').setRequired(true)
      .addChoices({ name: 'Setup', value: 'setup' }, { name: 'Info', value: 'info' }))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  
  new SlashCommandBuilder().setName('voicetime').setDescription('Check voice channel time')
    .addUserOption(option => option.setName('user').setDescription('The member to check')),
  
  new SlashCommandBuilder().setName('help').setDescription('View all commands')
].map(command => command.toJSON());

export async function registerSlashCommands(token, clientId) {
  const rest = new REST({ version: '10' }).setToken(token);
  
  try {
    console.log('🔄 Started refreshing slash commands...');
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log('✅ Successfully registered slash commands!');
  } catch (error) {
    console.error('❌ Failed to register slash commands:', error);
  }
}
