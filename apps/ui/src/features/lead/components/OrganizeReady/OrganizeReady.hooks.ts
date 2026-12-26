import type { IReadyView } from "@/features/lead/components/Organize/Organize.types";
import type { IOrganizeReadyProps } from "@/features/lead/components/OrganizeReady/OrganizeReady.types";

/** The step's view, as the Organize hooks built it. */
export function useOrganizeReady({ view }: IOrganizeReadyProps): IReadyView {
  return view;
}
