# Discord Bot Project

## Overview
A comprehensive Discord bot with full dual-command support (slash and prefix commands). Features advanced moderation, ticket system, leveling, economy, voice management, anti-nuker protection, and ProLogs. Built with Discord.js 14.16.3 and designed to run on Replit.

## Features
### Complete Feature Set
- **Dual Command Support**: All commands work with both slash (/) and prefix (!) commands
- **Moderation Tools**: Kick, ban, warn system with persistent warnings, blacklist management
- **Ticket System**: Create and manage support tickets with staff access control
- **Leveling & XP**: Message-based XP gain, levels, and leaderboards
- **Economy System**: 
  - Basic: Balance checking, coin transfers, daily rewards
  - Advanced: Work for coins, rob other users
- **Voice Management**:
  - TempVoice: Create and auto-delete temporary voice channels
  - Voice Time Tracking: Track time spent in voice channels
- **Reaction Spin Wheel**: Interactive giveaway/event system with emoji reactions
- **Word Filter**: Auto-delete blacklisted words
- **Message Logging**: Track edited and deleted messages
- **Member Stats**: Display user statistics and server info
- **DM System**: Send direct messages to members via bot
- **ProLogs**: Advanced logging for voice, roles, commands, member leave, and tickets
- **Anti-Nuker**: Protection against mass delete/ban/kick actions

### Not Implemented
- Music playback system (intentionally skipped due to native module compilation issues)

## Command Structure
All commands support both:
- **Slash commands**: `/command [options]`
- **Prefix commands**: `!command [args]`

### Available Commands

**Moderation** (Requires "Kick Members" or "Ban Members" permission):
- `/kick`, `!kick` - Kick a member
- `/ban`, `!ban` - Ban a member
- `/warn`, `!warn` - Warn a member
- `/warnings`, `!warnings` - View warnings
- `/blacklist`, `!blacklist` - Manage word blacklist

**Tickets** (Staff requires "Manage Channels" permission):
- `/ticket`, `!ticket` - Create support ticket
- `/closeticket`, `!closeticket` - Close a ticket
- `/tickets`, `!tickets` - List all open tickets

**Leveling**:
- `/rank`, `!rank` - View rank and XP
- `/leaderboard`, `!leaderboard` - View server leaderboard

**Economy**:
- `/balance`, `!balance` - Check coin balance
- `/give`, `!give` - Give coins to another user
- `/daily`, `!daily` - Claim daily reward (100 coins, 24hr cooldown)
- `/work` - Work for coins (slash only)
- `/rob` - Rob another user (slash only)

**Voice**:
- `/tempvoice` - Create temporary voice channel (slash only)
- `/voicetime` - Check voice time statistics (slash only)

**Utilities**:
- `/stats`, `!stats` - View member statistics
- `/serverinfo`, `!serverinfo` - View server information
- `/dm` - Send DM to a member (slash only)

**Spin Wheel**:
- `/spincreate`, `!spincreate` - Create a reaction wheel
- `/spin`, `!spin` - Show active wheel
- `/spincancel`, `!spincancel` - Cancel active wheel

## Project Structure
```
/
├── index.js                 # Main bot file with slash command handlers
├── registerCommands.js      # Slash command registration
├── config.js               # Bot configuration
├── commands/               # Command handlers (prefix commands)
│   ├── moderation.js       # Kick, ban, warn, blacklist
│   ├── tickets.js          # Ticket system
│   ├── leveling.js         # XP and level commands
│   ├── economy.js          # Economy system (basic + advanced)
│   ├── spinwheel.js        # Reaction wheel
│   ├── voice.js            # Voice management
│   └── stats.js            # Member stats
├── systems/                # Core systems
│   ├── dataManager.js      # JSON data persistence
│   ├── xpSystem.js         # XP tracking
│   ├── economySystem.js    # Economy management
│   ├── voiceManager.js     # Voice channel management
│   ├── voiceTracker.js     # Voice time tracking
│   ├── antiNuker.js        # Anti-nuker protection
│   ├── proLogs.js          # Advanced activity logging
│   └── logger.js           # Message logging
└── data/                   # JSON data storage
```

## Recent Changes
- 2025-11-09: Initial project setup with Discord.js integration
- 2025-11-09: Implemented all MVP features
- 2025-11-09: Added slash command support with dual-command architecture
- 2025-11-09: Implemented voice management and tracking systems
- 2025-11-09: Added advanced economy features (work, rob)
- 2025-11-09: Implemented ProLogs and anti-nuker protection
- 2025-11-09: Fixed all slash command interaction handling for production readiness

## Technical Architecture

### Slash Command Handling
All slash commands:
1. Defer the interaction immediately (`await interaction.deferReply()`)
2. Create a message adapter object that mimics prefix command message structure
3. Use `firstReply` tracking to route first response through `editReply`, subsequent through `followUp`
4. Provide both `channel.send` and `reply` shims for handler compatibility

### Data Persistence
- JSON file-based storage via DataManager
- Separate data files for: XP, economy, warnings, tickets, blacklist, spins, voice time, logs
- Auto-save on data changes

### Security
- Permission checks for moderation commands
- Staff role verification for ticket access
- Anti-nuker thresholds to prevent mass actions
- Proper error handling and validation

## User Preferences
- None specified yet

## Technical Stack
- Node.js 20
- Discord.js 14.16.3
- JSON file storage for data persistence
- Replit Discord integration for bot authentication
- Privileged Gateway Intents enabled (GuildMembers, GuildPresences, MessageContent)

## Known Limitations
- Music system not implemented (native module compilation issues with sodium-native, @discordjs/opus)
- Some newer commands (work, rob, dm, tempvoice, voicetime) are slash-only (prefix commands show helpful message to use slash)
- File-based JSON storage (consider database for larger deployments)

## Production Readiness
✅ Bot is production-ready with:
- Comprehensive error handling
- Proper interaction response handling
- No known timeout issues
- Full slash command support
- Backward compatibility with prefix commands
- Security features enabled
