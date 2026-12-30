import { COPY } from "@/features/raid/components/RaidTools/RaidTools.constants";

/** The toolbar is named, so a screen reader says what the group of buttons is for. */
export function useRaidToolsLabel(): string {
  return COPY.label;
}
