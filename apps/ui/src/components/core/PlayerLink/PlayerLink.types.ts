import type { ClassName } from "@/lib/game/Game.types";

export interface IPlayerLinkProps {
  name: string;
  characterId?: string | null;
  /** The class of someone who is not in the community, when it is known: their name is still shown in its colour. */
  cls?: ClassName | null;
}

/** Whether the name opens a profile; a player who has left is shown as plain text. */
export type IPlayerLinkView =
  | { linked: false; colour: string | undefined }
  | { linked: true; to: string; colour: string };
