import type { ILineUpPartiesProps } from "@/features/raid/components/LineUpParties/LineUpParties.types";
import { partyViewOf } from "@/features/raid/components/LineUpParties/LineUpParties.utils";

export function useLineUpParties({
  parties,
  players,
  bossIndex
}: ILineUpPartiesProps) {
  return parties.map((party) => partyViewOf(party, players, bossIndex));
}
