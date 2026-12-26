/** The boss's need as the words the heading line shows, e.g. "2 tanks". */
export interface IBossNeedText {
  tanks: string;
  healers: string;
  damage: string;
}

export interface IBossHeaderProps {
  name: string;
  need: IBossNeedText;
  /** The fight guide link, or null when the boss has none. */
  guideUrl: string | null;
  /** Hidden until someone is counted in: there is nothing to switch between yet. */
  showSwitch: boolean;
  mode: "roles" | "groups";
  onShowRoles: () => void;
  onShowGroups: () => void;
}

export interface IBossHeaderView {
  rolesPressed: boolean;
  groupsPressed: boolean;
  /** The guide address to link, or null when there is none to show. */
  guideUrl: string | null;
}
