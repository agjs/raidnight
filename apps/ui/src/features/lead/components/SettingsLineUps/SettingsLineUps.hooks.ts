import type {
  ISettingsLineUpsProps,
  ISettingsLineUpsView
} from "@/features/lead/components/SettingsLineUps/SettingsLineUps.types";

/** The line-ups arrive already worked out, so the view is the list of raid sizes. */
export function useSettingsLineUps({
  rows
}: ISettingsLineUpsProps): ISettingsLineUpsView {
  return { rows };
}
