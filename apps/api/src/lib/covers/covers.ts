import { requireAt } from "../collections/require";
import { hashOf } from "../ids/ids.utils";
import { COVERS } from "./covers.constants";
import { type CoverKey } from "./covers.types";

export function isCover(key: string): key is CoverKey {
  return COVERS.some((cover) => cover.key === key);
}

/** The cover a player chose, or one picked for them from their id so that profiles differ before anyone chooses. */
export function coverOf(chosen: string | null, userId: string): CoverKey {
  return chosen !== null && isCover(chosen)
    ? chosen
    : requireAt(COVERS, hashOf(userId) % COVERS.length, "a cover").key;
}
