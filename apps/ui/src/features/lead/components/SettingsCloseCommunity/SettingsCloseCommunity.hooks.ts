import type {
  ISettingsCloseCommunityProps,
  ISettingsCloseCommunityView
} from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.types";

/** The drawer arrives already worked out, so the view is the view it was given. */
export function useSettingsCloseCommunity({
  view
}: ISettingsCloseCommunityProps): ISettingsCloseCommunityView {
  return view;
}
