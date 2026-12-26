/*
 * Reading Blizzard's "characters on this account" answer. Pure: no network, no database.
 *
 * Forever has no realms: a character is "{name}-{surname}", lower case, unique per region. The account answer
 * lists characters under "wow_accounts[].characters[]"; each has a link to its own profile, whose last path part
 * is that slug. The first name alone is in "name".
 */
export interface IAccountCharacters {
  /** Blizzard's id for the Battle.net account. */
  accountId: string | null;
  /** "{name}-{surname}" slugs read from each character's profile link. Empty if the links are not of that shape. */
  slugs: string[];
  /** First names, lower case. The weaker evidence, used only when no slug could be read. */
  names: string[];
}

/** One character as the setup form needs it. Anything Blizzard did not say is null and the player fills it in. */
export interface IAccountCharacter {
  firstName: string;
  surname: string | null;
  cls: string | null;
  faction: string | null;
  level: number | null;
}
