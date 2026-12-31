import { COPY } from "@/features/raid/components/StandbyList/StandbyList.constants";
import type { IStandbyListProps } from "@/features/raid/components/StandbyList/StandbyList.types";

export function useStandbyList({ players }: IStandbyListProps) {
  return {
    isShown: players.length > 0,
    heading: `${COPY.heading}${String(players.length)}`
  };
}
