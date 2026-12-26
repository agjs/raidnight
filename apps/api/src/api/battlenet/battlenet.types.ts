import {
  type IAccountCharacter,
  type IAccountCharacters,
} from "../../lib/battlenet/battlenet.types";

/*
 * Linking a Battle.net account: Blizzard says which characters are on the account, and the player's characters
 * that are among them become verified. Nothing of Blizzard's answer is kept except the account id.
 */
export interface ILinkResult {
  /** Characters of this player that Blizzard confirmed. */
  verified: string[];
  /** Characters of this player that are not on the account. */
  notOnAccount: string[];
}

export interface IRemembered {
  at: number;
  accounts: Map<string, IAccountCharacters>;
  characters: (IAccountCharacter & { region: string })[];
}

export interface ISavedCharacter {
  id: string;
  firstName: string;
  surname: string;
  region: string;
}
