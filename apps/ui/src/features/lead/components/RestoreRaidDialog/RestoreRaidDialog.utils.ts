import { COPY } from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.constants";

export function restoreTitleOf(name: string): string {
  return `${COPY.titlePrefix}${name}${COPY.titleSuffix}`;
}

/** The toast after a restore: the raid is back, and how many players got the one notice. */
export function restoredToastOf(name: string, told: number): string {
  const noun = told === 1 ? COPY.singlePlayer : COPY.manyPlayers;

  return `${name} is back on. ${String(told)} ${noun}${COPY.toldSuffix}`;
}
