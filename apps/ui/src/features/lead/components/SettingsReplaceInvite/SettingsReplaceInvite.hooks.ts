import type {
  ISettingsReplaceInviteProps,
  ISettingsReplaceInviteView
} from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.types";

/** The drawer arrives already worked out, so the view is the view it was given. */
export function useSettingsReplaceInvite({
  view
}: ISettingsReplaceInviteProps): ISettingsReplaceInviteView {
  return view;
}
