export interface IAddMemberInput {
  guildId: string;
  discordUserId: string;
  botToken: string;
  // the player's own OAuth access token, used for this one call
  accessToken: string;
}

// status is the HTTP status (0: no answer); code is Discord's JSON error code when it sent one.
export interface IAddMemberAnswer {
  status: number;
  code: number | null;
}
