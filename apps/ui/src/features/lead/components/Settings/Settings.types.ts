import type { ILeaderSettings } from "@/features/lead/Lead.types";

/** The saved rules, or undefined while they load. */
export type ISettingsView = ILeaderSettings | undefined;

export interface ISettingsViewProps {
  view: ISettingsView;
}
