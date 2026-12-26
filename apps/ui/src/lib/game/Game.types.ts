export type ClassName =
  | "Warrior"
  | "Druid"
  | "Priest"
  | "Shaman"
  | "Paladin"
  | "Mage"
  | "Rogue"
  | "Hunter"
  | "Warlock";

/** The part a player fills in a raid. Derived from the spec, never chosen separately. */
export type RaidRole = "tank" | "healer" | "melee" | "ranged";

export type Region = "EU" | "US" | "KR" | "TW";

export type Faction = "Horde" | "Alliance";

/** One of the 28 specs in stat-weights. `id` is "class/spec", e.g. "warrior/fury". */
export interface ISpec {
  id: string;
  cls: ClassName;
  /** Display name, e.g. "Beast Mastery". */
  name: string;
  role: RaidRole;
}
