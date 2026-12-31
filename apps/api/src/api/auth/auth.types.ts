import { type FetchLike } from "../../clients/http/http-client.types";
import { type IHomeServerConfig } from "../../config/integrations.types";

// What a sign-in reaches outside the server; the tests give it a Discord of their own.
export interface ISignInDeps {
  fetchFn: FetchLike;
  // null: the server has no home Discord server, and sign-in adds the player nowhere
  home: IHomeServerConfig | null;
  now: () => number;
}

// What a sign-in carried through Discord in its state cookie.
export interface ISignInCarried {
  timeZone: string;
  invite: string | null;
  // the raid whose link the sign-in was started from: an open raid's link joins its community
  raidId: string | null;
}
