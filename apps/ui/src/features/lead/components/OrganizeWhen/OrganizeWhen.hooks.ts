import type { IWhenView } from "@/features/lead/components/Organize/Organize.types";
import type { IOrganizeWhenProps } from "@/features/lead/components/OrganizeWhen/OrganizeWhen.types";

/** The step's view, as the Organize hooks built it. */
export function useOrganizeWhen({ view }: IOrganizeWhenProps): IWhenView {
  return view;
}
