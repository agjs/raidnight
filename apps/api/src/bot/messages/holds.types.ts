/*
 * Held items: the notice a player gets when their soft reserve on an item is freed, and the raid-wide
 * notice when a hold is set or removed on a confirmed raid. Pure: the payload holds all the words.
 */
export interface IHoldFacts {
  itemName: string;
  heldFor: string;
  setBy: string;
  reason: string | null;
  raidName: string;
  raidId: string;
}
