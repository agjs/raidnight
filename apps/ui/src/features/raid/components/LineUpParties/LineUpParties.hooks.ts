import { openPlaceLabel } from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.utils";
import type { ILineUpPartiesProps } from "@/features/raid/components/LineUpParties/LineUpParties.types";
import {
  nextGroupNumber,
  partyViewOf
} from "@/features/raid/components/LineUpParties/LineUpParties.utils";

export function useLineUpParties({
  parties,
  players,
  bossIndex,
  edit,
  raidSize
}: ILineUpPartiesProps) {
  const onAssign = edit?.role === "leader" ? edit.onAssign : undefined;
  const pickFor = (number: number) =>
    onAssign === undefined
      ? null
      : {
          label: openPlaceLabel({ party: number }),
          onPick: () => {
            onAssign({ party: number });
          }
        };
  const next = nextGroupNumber(parties, raidSize);
  const nextPick = next === null ? null : pickFor(next);

  return {
    groups: parties.map((party) => {
      const view = partyViewOf(party, players, bossIndex);

      // a group with room shows one open seat a leader fills with a member who has not signed up
      return {
        ...view,
        openPick: view.slot.full ? null : pickFor(party.number)
      };
    }),
    // every group is full and the raid is not: the next group, with its first seat open
    next:
      next === null || nextPick === null
        ? null
        : { number: next, openPick: nextPick }
  };
}
