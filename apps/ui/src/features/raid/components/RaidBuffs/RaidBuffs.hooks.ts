import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import type { IRaidBuffsProps } from "@/features/raid/components/RaidBuffs/RaidBuffs.types";
import { buffText } from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

export function useRaidBuffs({ buffs, players }: IRaidBuffsProps) {
  return {
    isShown: buffs.assignments.length > 0 || buffs.missing.length > 0,
    missing: buffs.missing.map((buff) => ({
      id: buff.id,
      text: `${COPY.no}${buff.name}: ${buff.reason}`
    })),
    providers: buffs.assignments.map((assignment) => ({
      id: assignment.playerId,
      name:
        players.find((player) => player.id === assignment.playerId)?.name ??
        COPY.unknown,
      runs: assignment.buffs.map(buffText).join(", ")
    })),
    hasAssumed: buffs.assignments.some((assignment) =>
      assignment.buffs.some((buff) => buff.assumed)
    )
  };
}
