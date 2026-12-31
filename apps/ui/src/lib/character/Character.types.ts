import type { ClassName, Faction, Region } from "@/lib/game/Game.types";

export interface ICharacter {
  /** Absent while setting up a new character. */
  id?: string;
  firstName: string;
  surname: string;
  region: Region;
  faction: Faction;
  cls: ClassName;
  /** Main spec id, e.g. "warrior/fury". */
  spec: string;
  /** Optional second spec of the same class. */
  secondSpec: string | null;
  /** Blizzard confirmed it is on the player's Battle.net account: gear and recipes are read from the game. */
  verified?: boolean;
}

/** A character Blizzard says is on the player's account. What it did not say is null. */
export interface IBattlenetCharacter {
  firstName: string;
  surname: string | null;
  cls: string | null;
  faction: string | null;
  level: number | null;
  region: string;
}

export interface IOwnCharacter {
  id: string;
  /** Blizzard confirmed it is on the player's Battle.net account. */
  verified?: boolean;
  firstName: string;
  surname: string;
  cls: ClassName;
  spec: string;
  /** Played in the community the page is in. */
  playingHere: boolean;
}

/** One profession of a character. `fromGame` rows were read from the game and carry a skill level. */
export interface IPlayerProfession {
  name: string;
  /** What the profession makes that a raid cares about, in a few words. */
  makes: string;
  skill: number | null;
  maxSkill: number | null;
  fromGame: boolean;
}

/** One kind of raid supply and the recipes of that kind. */
export interface ISupply {
  key: string;
  profession: string;
  label: string;
  hint: string;
  recipes: string[];
}

/** What has been read from the game for a character. */
export interface IGameView {
  avatarUrl: string | null;
  talents: { active: boolean; trees: { name: string; points: number }[] }[];
  gear: {
    slot: string;
    name: string;
    quality: string | null;
    enchant: string | null;
    icon: string | null;
    tip: (
      | { kind: "gold" | "plain" | "green" | "dim"; text: string }
      | { kind: "split"; left: string; right: string }
    )[];
  }[];
  supplies: ISupply[];
  /** Gear score for the main spec, from what the game says the character wears. */
  score?: number | null;
  /** The average item level of the worn gear, beside the score. */
  itemLevel?: number | null;
  recipes: number;
  readAt: string | null;
}

/** A player as other members see them. */
export interface IPlayerProfile {
  /** Null until the character has been read from the game. */
  game?: IGameView | null;
  /** Blizzard confirmed the character is on its owner's Battle.net account. */
  verified?: boolean;
  characterId: string;
  userId: string;
  name: string;
  surname: string;
  cls: ClassName;
  /** Spec ids, e.g. "warrior/fury". */
  spec: string;
  secondSpec: string | null;
  region: Region;
  faction: Faction;
  /** In this community: the day they joined and their attendance over the last six weeks. */
  memberSince: string | null;
  attended: { attended: number; of: number } | null;
  /** The picture at the top of their profile: public/cover-<key>.jpg. */
  cover: string;
  /** Optional: the name the player goes by. */
  realName: string | null;
  /** Optional: a line or two the player wrote about themselves. */
  about: string | null;
  professions: IPlayerProfession[];
  armoryUrl: string;
}

export interface IMyProfile {
  profile: IPlayerProfile | null;
  /** The covers a player may choose from. */
  covers: { key: string; name: string }[];
  /** The professions a player may choose from, and how many. */
  choices: { name: string; makes: string }[];
  limit: number;
  /** True once the game has reported the professions: they are no longer the player's to edit. */
  fromGame: boolean;
}
