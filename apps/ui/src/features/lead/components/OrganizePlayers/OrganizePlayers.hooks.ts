import type { IPlayersView } from "@/features/lead/components/Organize/Organize.types";
import type { IOrganizePlayersProps } from "@/features/lead/components/OrganizePlayers/OrganizePlayers.types";

/** The step's view, as the Organize hooks built it. */
export function useOrganizePlayers({
  view
}: IOrganizePlayersProps): IPlayersView {
  return view;
}
