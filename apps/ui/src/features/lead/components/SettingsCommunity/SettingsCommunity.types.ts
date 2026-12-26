import type { ICommunitySettings } from "@/features/lead/Lead.types";

/** The saved community page, or undefined while it loads. */
export type ISettingsCommunityView = ICommunitySettings | undefined;

export interface ISettingsCommunityViewProps {
  view: ISettingsCommunityView;
}
