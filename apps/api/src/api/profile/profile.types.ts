import type * as schema from "../../clients/postgres/schema";
import { type Role } from "../../lib/roles/roles.types";
import { type TipLine } from "../../lib/blizzard/blizzard-map.types";
import { type ISupplyView } from "../../lib/raid-crafts/raid-crafts.types";

/*
 * What a player says about themselves and their character's professions: read for the community's player
 * list, written from "my page". A Blizzard profile sync owns the professions once it has returned any.
 */
export interface IProfessionView {
  name: string;
  makes: string;
  skill: number | null;
  maxSkill: number | null;
  source: "player" | "blizzard";
}

export interface IPlayerProfile {
  characterId: string;
  userId: string;
  name: string;
  surname: string;
  cls: string;
  spec: string;
  mainRole: string;
  region: string;
  faction: string;
  secondSpec: string | null;
  realName: string | null;
  about: string | null;
  cover: string;
  professions: IProfessionView[];
  armoryUrl: string;
  /** Blizzard confirmed the character is on its owner's Battle.net account. */
  verified: boolean;
  /** From the game, when it has been read: picture, talents, what it wears and what it can make for a raid. */
  game: IGameView | null;
  /** In the community asked about: when they joined and their attendance over the last six weeks. Null for a character outside one. */
  memberSince: string | null;
  attended: { attended: number; of: number } | null;
}

export interface IGameView {
  avatarUrl: string | null;
  /** The active spec's points per tree, biggest first, and the second spec's, when it has one. */
  talents: { active: boolean; trees: { name: string; points: number }[] }[];
  gear: {
    slot: string;
    name: string;
    quality: string | null;
    enchant: string | null;
    icon: string | null;
    tip: TipLine[];
  }[];
  /** Recipes sorted into raid supplies; `recipes` counts everything the character knows. */
  supplies: ISupplyView[];
  recipes: number;
  /** Gear score as the game's addons count it, worked out from what the game says the character wears. */
  score: number | null;
  /** The average item level of the worn items, beside the score. */
  itemLevel: number | null;
  readAt: string | null;
}

/** The character and user columns a player profile is built from. */
export interface IProfileRow {
  characterId: string;
  userId: string;
  name: string;
  surname: string;
  region: string;
  faction: string;
  secondSpec: string | null;
  cls: string;
  spec: string;
  mainRole: string;
  verifiedAt: Date | null;
  realName: string | null;
  about: string | null;
  cover: string | null;
}

/** A character as the save endpoint receives it; `id` is one of the caller's, or "new". */
export interface ICharacterInput {
  id?: string;
  firstName: string;
  surname: string;
  region: string;
  faction: string;
  class: string;
  mainRole: Role;
  secondSpec?: string | null;
  switchOk?: boolean;
  spec: string;
}

/** What a player saves from "my page". */
export interface IProfileInput {
  realName?: string | null;
  about?: string | null;
  cover?: string;
  professions?: string[];
}

/** Database rows the profile services read, typed from the schema. */
export type ProfessionRow = typeof schema.characterProfessions.$inferSelect;
export type GearRow = typeof schema.characterEquipment.$inferSelect;
export type CharacterRow = typeof schema.characters.$inferSelect;
export type ScheduledRaidRow = typeof schema.scheduledRaids.$inferSelect;
export type OverrideRow = typeof schema.availabilityOverrides.$inferSelect;

/** A character's recipe as the game lists it, by profession. */
export interface IRecipeRow {
  characterId: string;
  profession: string;
  name: string;
}

/** A character's stored game data, as the player profile reads it. */
export interface ICharacterGameRow {
  id: string;
  avatarUrl: string | null;
  talents: IGameView["talents"] | null;
  score: number | null;
  itemLevel: number | null;
}

/** What a player profile adds to a character's own row: professions, game data, community facts. */
export interface IProfileExtras {
  professions: IProfessionView[];
  game: IGameView | null;
  memberSince: string | null;
  attended: { attended: number; of: number } | null;
}

/** A usual quarter of an hour as the player saves it, in their own zone: the minute of the day it starts at. */
export interface IUsualSlot {
  weekday: number;
  minute: number;
}
