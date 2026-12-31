import type { ClassName } from "@/lib/game/Game.types";
import type { IRemovedPlayer } from "@/lib/raid/Raid.types";

export interface IRemovedListProps {
  raidId: string;
  removed: IRemovedPlayer[];
}

/** One removed player as the list shows them. */
export interface IRemovedRow {
  id: string;
  name: string;
  /** The player's profile, opened by their name. Null while it is not known. */
  to: string | null;
  cls: ClassName;
  /** Who removed them and why: "Removed by Vexa · too many healers". */
  line: string;
  onAddBack: () => void;
}

export interface IRemovedListViewProps {
  heading: string;
  rows: IRemovedRow[];
}
