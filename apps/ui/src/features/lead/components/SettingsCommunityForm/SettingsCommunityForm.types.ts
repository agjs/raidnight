import type { ChangeEvent } from "react";

import type { paths as IPaths } from "@/lib/api/schema";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

import type { ICommunitySettings } from "@/features/lead/Lead.types";
import type { ISettingsCloseCommunityView } from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.types";

/** The body the community page is saved with. */
export type TCommunitySaveInput = NonNullable<
  IPaths["/api/admin/community"]["put"]["requestBody"]
>["content"]["application/json"];

/** What the form currently holds; saved on Save. */
export interface ICommunityDraft {
  name: string;
  aboutDoc: IRichTextDoc | null;
  discordUrl: string;
  gameInvite: string;
  listed: boolean;
  crest: string;
}

export interface ISettingsCommunityFormProps {
  initial: ICommunitySettings;
}

export interface ICrestOptionView {
  key: string;
  name: string;
  selected: boolean;
  onSelect: () => void;
}

/** Everything the community form shows, already worked out by its hook. */
export interface ISettingsCommunityFormView {
  title: string;
  viewHref: string;
  saveLabel: string;
  isSaveDisabled: boolean;
  onSave: () => void;
  onRequestClose: () => void;
  name: string;
  isRenamed: boolean;
  onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  crestOptions: ICrestOptionView[] | undefined;
  aboutLabel: string;
  aboutDoc: IRichTextDoc | null;
  onAboutChange: (doc: IRichTextDoc) => void;
  discordUrl: string;
  onDiscordUrlChange: (event: ChangeEvent<HTMLInputElement>) => void;
  gameInvite: string;
  onGameInviteChange: (event: ChangeEvent<HTMLInputElement>) => void;
  visibilityNote: string;
  isPrivateSelected: boolean;
  isPublicSelected: boolean;
  onMakePrivate: () => void;
  onMakePublic: () => void;
  closeDialog: ISettingsCloseCommunityView | undefined;
}

export interface ISettingsCommunityFormViewProps {
  view: ISettingsCommunityFormView;
}
