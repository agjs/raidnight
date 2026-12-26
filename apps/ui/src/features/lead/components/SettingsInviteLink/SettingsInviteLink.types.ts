import type { ISettingsReplaceInviteView } from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.types";

/** The invite link card, already worked out by its hook. */
export interface ISettingsInviteLinkView {
  url: string;
  expiryText: string;
  onOpenReplace: () => void;
  onCopy: () => void;
  replaceDialog: ISettingsReplaceInviteView | undefined;
}

export interface ISettingsInviteLinkViewProps {
  view: ISettingsInviteLinkView | undefined;
}
