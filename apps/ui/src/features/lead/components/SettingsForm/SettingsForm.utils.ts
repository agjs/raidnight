import type { ILeaderSettings, ILineUpSize } from "@/features/lead/Lead.types";
import type { TLineUpKey } from "@/features/lead/components/SettingsForm/SettingsForm.types";

/** True when the draft differs from what is saved, so Save has something to send. */
export function isDraftDirty(
  draft: ILeaderSettings,
  saved: ILeaderSettings
): boolean {
  return JSON.stringify(draft) !== JSON.stringify(saved);
}

/** A copy of the line-ups with one size changed; every other raid size is kept as it was. */
export function withLineUpSize(
  lineUps: ILineUpSize[],
  index: number,
  key: TLineUpKey,
  value: number
): ILineUpSize[] {
  return lineUps.map((lineUp, position) => {
    if (position !== index) {
      return lineUp;
    }

    return { ...lineUp, [key]: value };
  });
}
