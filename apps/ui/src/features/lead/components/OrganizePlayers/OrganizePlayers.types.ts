import type { IPlayersView } from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizePlayersProps {
  view: IPlayersView;
  /** Shown on the raid page itself, where a link to the line-up would lead nowhere new. */
  inRaid?: boolean;
}
