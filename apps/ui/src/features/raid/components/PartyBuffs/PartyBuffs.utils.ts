import type { IPartyEffect, IRosterPlayer } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/PartyBuffs/PartyBuffs.constants";

/** "Ann", "Ann and Bo", "Ann, Bo and Cy". */
export function listOf(names: string[]): string {
  if (names.length <= 1) {
    return names.join("");
  }

  return `${names.slice(0, -1).join(", ")}${COPY.and}${names.at(-1) ?? ""}`;
}

/** One buff of a party as it is shown: its name, who runs it, and who it is for. */
export function buffViewOf(
  effect: IPartyEffect,
  members: string[],
  players: IRosterPlayer[]
) {
  const nameOf = (id: string) =>
    players.find((player) => player.id === id)?.name ?? COPY.unknown;
  const others = effect.gains.filter((id) => id !== effect.provider);
  const isForAll = effect.gains.length >= members.length && members.length > 1;

  return {
    id: effect.id,
    name: effect.name,
    // two Shadow priests in one party each run their own Vampiric Embrace
    key: `${effect.id}-${effect.provider}`,
    label: effect.needs === null ? effect.name : `${effect.name}${COPY.ifMark}`,
    needs: effect.needs,
    gives: effect.gives,
    numbers: effect.numbers,
    provider: nameOf(effect.provider),
    // the provider alone gains: the buff is theirs
    gainers: isForAll
      ? COPY.wholeGroup
      : listOf((others.length > 0 ? others : effect.gains).map(nameOf)),
    assumed: effect.assumed
  };
}
