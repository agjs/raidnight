import type { CommunityRole } from "@/lib/community/Community.types";

import type { IconName } from "@/components/ui/Icon/index";

export interface ILeaderStatsView {
  standing: string;
  attended: number | null;
  of: number;
  noShows: number;
  noShowsClass: string;
  benched: number;
  gearText: string;
}

export interface ILeaderRoleOptionView {
  id: CommunityRole;
  icon: IconName;
  hint: string;
  checked: boolean;
  onSelect: () => void;
}

export interface ILeaderPickOptionView {
  key: string;
  icon: IconName;
  label: string;
  hint: string;
  checked: boolean;
  onSelect: () => void;
}

export interface ILeaderRolesView {
  note: string | null;
  options: ILeaderRoleOptionView[];
}

export interface ILeaderRemoveView {
  name: string;
  isRemoving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export interface ILeaderPanelView {
  name: string;
  stats: ILeaderStatsView;
  roles: ILeaderRolesView | null;
  picks: ILeaderPickOptionView[] | null;
  canRemove: boolean;
  removing: ILeaderRemoveView | null;
  onOpenRemove: () => void;
}

export interface ILeaderInput {
  name: string;
  role: CommunityRole;
  pin: "in" | "out" | null;
  standing: string;
  attended: number;
  of: number;
  noShows: number;
  benched: number;
  gear: number;
  you?: boolean;
  owner?: boolean;
}
