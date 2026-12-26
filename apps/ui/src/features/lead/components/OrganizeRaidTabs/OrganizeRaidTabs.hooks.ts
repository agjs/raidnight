import { ORGANIZE_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type {
  IOrganizeRaidTabsProps,
  IOrganizeRaidTabsView
} from "@/features/lead/components/OrganizeRaidTabs/OrganizeRaidTabs.types";

export function useOrganizeRaidTabs({
  tabs
}: IOrganizeRaidTabsProps): IOrganizeRaidTabsView {
  return { tabs, label: ORGANIZE_COPY.raidsLabel };
}
