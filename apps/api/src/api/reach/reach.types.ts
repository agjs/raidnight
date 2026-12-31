import { type FetchLike } from "../../clients/http/http-client.types";
import { type IHomeServerConfig } from "../../config/integrations.types";
import { type ReachState, type Reconnect } from "../../lib/reach/reach.types";

export interface IMyReach {
  state: ReachState;
  // whether this server adds players to a Discord server of its own, which picks the words for a refusal
  homeServer: boolean;
  reconnect: Reconnect;
}

export interface IJoinInput {
  userId: string;
  discordId: string;
  // the player's own OAuth access token from this sign-in
  accessToken: string;
}

export interface IJoinDeps {
  home: IHomeServerConfig;
  fetchFn: FetchLike;
  now: () => number;
}
