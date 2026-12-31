import {
  type JOIN_FAILURE,
  type REACH,
  type RECONNECT,
} from "./reach.constants";

export type JoinFailure = (typeof JOIN_FAILURE)[keyof typeof JOIN_FAILURE];

// Whether the bot can message a player, and when it cannot, the one reason.
export type ReachState = (typeof REACH)[keyof typeof REACH];

// What the site does about a player the bot cannot reach: sends them to Discord itself, offers it, or neither.
export type Reconnect = (typeof RECONNECT)[keyof typeof RECONNECT];

export type JoinOutcome =
  { joined: true } | { joined: false; reason: JoinFailure };

// The latest message the bot tried to deliver to a player, when Discord refused it for good.
export interface ILastFailure {
  failedAt: Date;
  code: number | null;
  text: string | null;
}

export interface IReachFacts {
  // DISCORD_HOME_GUILD_ID is set
  homeServer: boolean;
  messagesOff: boolean;
  joinedAt: Date | null;
  joinError: string | null;
  // null when the latest delivery got through, or there was none
  lastFailure: ILastFailure | null;
}

export interface IReconnectFacts {
  // Discord sign-in is set up on this server
  canSignIn: boolean;
  triedAt: Date | null;
  nowMs: number;
}
