import type { IconName } from "@/components/ui/Icon/index";

import type { InviteExpiry } from "@/features/lead/Lead.types";

/** One choice of how long the new link works; the selected one is marked. */
export interface ISettingsExpiryOptionView {
  value: InviteExpiry;
  label: string;
  selected: boolean;
  icon: IconName;
  onSelect: () => void;
}

/** The replace-link drawer, already worked out by the invite link hook. */
export interface ISettingsReplaceInviteView {
  options: ISettingsExpiryOptionView[];
  isPending: boolean;
  onReplace: () => void;
  onKeep: () => void;
  onClose: () => void;
}

export interface ISettingsReplaceInviteProps {
  view: ISettingsReplaceInviteView;
}

export interface ISettingsExpiryOptionsProps {
  options: ISettingsExpiryOptionView[];
}

export interface ISettingsReplaceInviteViewProps {
  view: ISettingsReplaceInviteView;
}
