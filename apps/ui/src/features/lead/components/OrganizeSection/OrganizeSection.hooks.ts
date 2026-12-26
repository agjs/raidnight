import { withKeys } from "@/features/lead/components/Organize/Organize.utils";
import type {
  IOrganizeSectionProps,
  IOrganizeSectionView
} from "@/features/lead/components/OrganizeSection/OrganizeSection.types";

export function useOrganizeSection({
  state,
  ...rest
}: IOrganizeSectionProps): IOrganizeSectionView {
  return { ...rest, parts: withKeys(state) };
}
