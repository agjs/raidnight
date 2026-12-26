import type { IHomeCommunity } from "@/components/core/AppShell/AppShell.types";

/** What the outer frame shows: the player's home community, when they have one. */
export interface IOuterShellView {
  home: IHomeCommunity | null;
}
