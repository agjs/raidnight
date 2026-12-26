import { type IRemembered } from "./battlenet.types";
import { readAccount, readCharacters } from "../../lib/battlenet/battlenet";
import { type IAccountCharacters } from "../../lib/battlenet/battlenet.types";
import { nowMs } from "../../lib/time/now";

/*
 * What Blizzard said is on the account, remembered for a short while so the player can pick a character from it
 * while setting up. Kept in memory only (one server process), never written down, and gone after the time below.
 */
const PICK_FOR_MS = 20 * 60 * 1000;

const remembered = new Map<string, IRemembered>();

export function rememberAccount(
  userId: string,
  answers: Map<string, unknown>,
  now: number = nowMs()
): void {
  const accounts = new Map<string, IAccountCharacters>();
  const characters: IRemembered["characters"] = [];

  for (const [region, body] of answers) {
    accounts.set(region, readAccount(body));

    for (const character of readCharacters(body)) {
      characters.push({ ...character, region: region.toUpperCase() });
    }
  }

  remembered.set(userId, { at: now, accounts, characters });
}

export function fresh(userId: string, now: number): IRemembered | null {
  const entry = remembered.get(userId);

  if (!entry) {
    return null;
  }

  if (now - entry.at > PICK_FOR_MS) {
    remembered.delete(userId);

    return null;
  }

  return entry;
}

/** The characters the player can pick from, right after a Battle.net sign-in. Empty when there was none lately. */
export function accountCharacters(
  userId: string,
  now: number = nowMs()
): IRemembered["characters"] {
  return fresh(userId, now)?.characters ?? [];
}
