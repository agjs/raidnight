import type { IPlayerProfile } from "@/lib/character/Character.types";

export interface IPlayerListRowView {
  characterId: string;
  to: string;
  /** The game's picture when the player has one; otherwise the class icon is drawn. */
  avatarUrl: string | null;
  cls: IPlayerProfile["cls"];
  colour: string;
  name: string;
  surname: string;
  verified: boolean;
  subtitle: string;
  professions: { name: string }[];
}

/** Only what the order needs, so a test can pass a plain object. */
export type RankedPlayer = Pick<IPlayerProfile, "name" | "spec">;

export interface IPlayerListView {
  rows: IPlayerListRowView[];
}
