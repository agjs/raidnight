export interface IPlayerLinkProps {
  name: string;
  characterId?: string | null;
}

/** Whether the name opens a profile; a player who has left is shown as plain text. */
export type IPlayerLinkView =
  { linked: false } | { linked: true; to: string; colour: string };
