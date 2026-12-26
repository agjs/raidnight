import { requireAt } from "../collections/require";
import { hashOf } from "../ids/ids.utils";
import { CRESTS } from "./crests.constants";
import { type CrestKey } from "./crests.types";

export function isCrest(key: string): key is CrestKey {
  return CRESTS.some((crest) => crest.key === key);
}

/** The crest a community chose, or one picked from its id so that communities differ before anyone chooses. */
export function crestOf(chosen: string | null, communityId: string): CrestKey {
  return chosen !== null && isCrest(chosen)
    ? chosen
    : requireAt(CRESTS, hashOf(communityId) % CRESTS.length, "a crest").key;
}
