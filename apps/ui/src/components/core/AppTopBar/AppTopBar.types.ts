import type { IHomeCommunity } from "@/components/core/AppShell/AppShell.types";
import type { IconName } from "@/components/ui/Icon/index";

export interface IHudTabProps {
  to: string;
  label: string;
  icon: IconName;
  inside: boolean;
  href: string;
}

export interface ILeadTabsProps {
  home: IHomeCommunity;
  inside: boolean;
}
