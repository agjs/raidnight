/** A craftable or brought item, with what its tooltip shows. */
export interface ICraftTip {
  name: string;
  icon?: string | null;
  use?: string | null;
  type?: string | null;
  rarity?: string | null;
  lines?: string[];
  needs?: { name: string; count: number }[];
  makes?: number | null;
  skill?: number | null;
  /** The profession that makes it, and where it comes from when nobody crafts it. */
  craft?: string | null;
  from?: string | null;
  /** An enchant: its effect is on the gear for good, not something to use. */
  enchant?: boolean;
  makers: { characterId: string; name: string; cls: string }[];
}

export type CraftTip = ICraftTip;

export interface ICraftNameProps {
  item: ICraftTip;
}
