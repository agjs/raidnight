/*
 * Discord's JSON error codes for a direct message it will not deliver: 50007 "Cannot send messages to this user"
 * and 50278 "Cannot send messages to this user due to having no mutual guilds".
 */
export const CANNOT_MESSAGE_CODES: readonly number[] = [50_007, 50_278];

// A failure stored before the code was kept: only the HTTP status is in its text.
export const CANNOT_MESSAGE_TEXT = /failed with 403$/;

// Why the last try to add a player to the home server failed, as stored on the player.
export const JOIN_FAILURE = {
  // the player said no on Discord's consent screen
  declined: "declined",
  // 30001: the account is in as many servers as Discord allows
  serverLimit: "server-limit",
  // 40007: the player is banned from the home server
  banned: "banned",
  // the bot is not in the server, lacks Create Invite, or has no token
  bot: "bot-permission",
  // Discord did not take the player's grant: the scope was not given, or the token was refused
  grant: "grant-refused",
  // Discord did not answer, answered with a server error, or kept rate-limiting
  down: "discord-down",
} as const;

// How long the site waits before it sends a player to Discord by itself again after a try that did not work.
export const AUTO_RECONNECT_DAYS = 7;

export const REACH = {
  ok: "ok",
  messagesOff: "messages-off",
  notJoined: "not-joined",
  declined: "declined",
  serverLimit: "server-limit",
  banned: "banned",
  joinFailed: "join-failed",
  refused: "refused",
} as const;

export const RECONNECT = {
  auto: "auto",
  offer: "offer",
  none: "none",
} as const;
