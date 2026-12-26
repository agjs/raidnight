/*
 * The professions a character can have, and what each one makes that a raid cares about. The player picks
 * up to two crafting or gathering professions; a Blizzard profile sync, when keys exist, overwrites them.
 */
export type ProfessionKind = "crafting" | "gathering" | "secondary";

export interface IProfession {
  name: string;
  kind: ProfessionKind;
  makes: string;
}
