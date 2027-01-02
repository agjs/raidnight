import type { IRaidTeams } from "@/lib/raid/Raid.types";

export interface ITeamSwitchProps {
  teams: IRaidTeams;
  /** Both teams are shown side by side, not the page of one of them. */
  isBoth: boolean;
  /** The loot tab is open: the other team's page opens on its loot too. */
  keepsLoot: boolean;
}
