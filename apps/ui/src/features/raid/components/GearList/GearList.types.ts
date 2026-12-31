import type { ClassName } from "@/lib/game/Game.types";
import type { IBelowBarPlayer } from "@/lib/raid/Raid.types";

export interface IGearListProps {
  raidId: string;
  below: IBelowBarPlayer[];
  /** Opens the drawer that removes a signed-up player from the raid. */
  onRemove: (player: { id: string; name: string }) => void;
}

/** One player under the bar as the list shows them. */
export interface IGearRow {
  id: string;
  name: string;
  /** The player's profile, opened by their name. Null while it is not known. */
  to: string | null;
  cls: ClassName;
  /** Their score and how they stand: "Gear score 762 · asked to join". */
  line: string;
  /** Signed up already: the action removes them. Otherwise it lets them in. */
  isSignedUp: boolean;
  onLetIn: () => void;
  onRemove: () => void;
}

export interface IGearListViewProps {
  heading: string;
  rows: IGearRow[];
}
