export interface IGuildChannelsConfig {
  guildId: string;
  botToken: string;
  // the bot's own user id, which is its application's id: it must see the channels it makes
  botUserId: string;
}

/*
 * What the bot does to the product's own Discord server for a community: a role, a private channel only that
 * role sees, the role on and off a member, and a line in the channel. Every call throws a TransportError when
 * Discord refuses it, except where a method says otherwise.
 */
export interface IGuildChannels {
  createRole: (name: string) => Promise<string>;
  createChannel: (name: string, roleId: string) => Promise<string>;
  /** False when the player is not in the server (yet): there is nobody to give the role to. */
  addRole: (discordUserId: string, roleId: string) => Promise<boolean>;
  /** A player who left the server has lost the role already: that is not a failure. */
  removeRole: (discordUserId: string, roleId: string) => Promise<void>;
  /** A line in a channel. It pings `mention` and nobody else; without one, it pings nobody. */
  say: (channelId: string, content: string, mention?: string) => Promise<void>;
}
