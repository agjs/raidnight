import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import type { IRaidBuffsProps } from "@/features/raid/components/RaidBuffs/RaidBuffs.types";
import { buffText } from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

export function useRaidBuffs({ buffs, players }: IRaidBuffsProps) {
  const nameOf = (id: string) =>
    players.find((player) => player.id === id)?.name ?? COPY.unknown;

  return {
    isShown: buffs.assignments.length > 0 || buffs.missing.length > 0,
    // what is not counted: a buff that depends on something we cannot see, and one that adds nothing to another
    asides: [
      ...buffs.options.map((option) => ({
        id: option.id,
        text: `${option.name}${COPY.ifLead}${nameOf(option.playerId)}${COPY.has}${option.needs}`
      })),
      ...buffs.duplicates.map((duplicate) => ({
        id: duplicate.id,
        text: `${duplicate.name} (${nameOf(duplicate.playerId)})${COPY.sameAs}${duplicate.sameAs}${COPY.countedOnce}`
      }))
    ],
    missing: buffs.missing.map((buff) => ({
      id: buff.id,
      text: `${COPY.no}${buff.name}: ${buff.reason}`
    })),
    providers: buffs.assignments.map((assignment) => ({
      id: assignment.playerId,
      name: nameOf(assignment.playerId),
      runs: assignment.buffs.map(buffText).join(", ")
    })),
    hasAssumed: buffs.assignments.some((assignment) =>
      assignment.buffs.some((buff) => buff.assumed)
    )
  };
}
