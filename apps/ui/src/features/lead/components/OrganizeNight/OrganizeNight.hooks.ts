import type { INightView } from "@/features/lead/components/Organize/Organize.types";
import type { IOrganizeNightProps } from "@/features/lead/components/OrganizeNight/OrganizeNight.types";

/** The step's view, as the Organize hooks built it. */
export function useOrganizeNight({ view }: IOrganizeNightProps): INightView {
  return view;
}
