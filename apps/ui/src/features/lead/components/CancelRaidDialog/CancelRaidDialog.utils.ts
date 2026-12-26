import { COPY } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.constants";

/** What the drawer says about how many players are told; `told` is undefined while the count loads. */
export function describeTold(
  told: number | undefined,
  isError: boolean
): string {
  if (isError) {
    return COPY.couldNotCount;
  }

  if (told === undefined) {
    return COPY.counting;
  }

  if (told === 0) {
    return COPY.nobodySignedUp;
  }

  const noun = told === 1 ? COPY.singlePlayer : COPY.manyPlayers;

  return `${String(told)} ${noun} ${COPY.told}`;
}
