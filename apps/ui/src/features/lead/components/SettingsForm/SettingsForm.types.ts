import type { ILeaderSettings } from "@/features/lead/Lead.types";
import type { ISettingsLineUpView } from "@/features/lead/components/SettingsLineUps/SettingsLineUps.types";
import type { ISettingsRuleRowView } from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow.types";

/** The number fields of the rules; the only keys a rule row can change. */
export type TSettingsNumberKey = {
  [K in keyof ILeaderSettings]: ILeaderSettings[K] extends number ? K : never;
}[keyof ILeaderSettings];

export type TLineUpKey = "tanks" | "healers" | "damage";

/** Static description of one rule row: which setting it changes and how it reads. */
export interface ISettingsRuleSpec {
  key: TSettingsNumberKey;
  label: string;
  hint: string;
  unit: string;
}

export interface ISettingsFormProps {
  initial: ILeaderSettings;
}

/** Everything the rules form shows, already worked out by its hook. */
export interface ISettingsFormView {
  title: string;
  intro: string;
  saveLabel: string;
  isSaveDisabled: boolean;
  onSave: () => void;
  isAdmin: boolean;
  lineUps: ISettingsLineUpView[];
  fairness: ISettingsRuleRowView[];
  offers: ISettingsRuleRowView[];
}

export interface ISettingsFormViewProps {
  view: ISettingsFormView;
}
