import { plural } from "@/lib/format/format";

import { COPY } from "@/features/raid/components/AddonDialog/AddonDialog.constants";

export function planCopiedText(players: number, reserves: number): string {
  const playerText = plural(players, COPY.player, COPY.players);
  const reserveText = plural(reserves, COPY.reservedItem, COPY.reservedItems);

  return `${COPY.planCopied} ${playerText}, ${reserveText}. ${COPY.pasteHint}`;
}

export function copyFailureText(failure: unknown): string {
  return failure instanceof Error ? failure.message : COPY.copyFailed;
}
