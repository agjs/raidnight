import type { IOrganizeTab } from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizeRaidTabsProps {
  tabs: IOrganizeTab[];
}

export interface IOrganizeRaidTabsView {
  tabs: IOrganizeTab[];
  label: string;
}
