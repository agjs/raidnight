import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import type { IRaidBuffsProps } from "@/features/raid/components/RaidBuffs/RaidBuffs.types";
import {
  buffLabel,
  needsText
} from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

/** Each line is a buff's name, which says what the buff does when pointed at, and the words around it. */
export function useRaidBuffs({ buffs, players }: IRaidBuffsProps) {
  const nameOf = (id: string) =>
    players.find((player) => player.id === id)?.name ?? COPY.unknown;

  return {
    isShown: buffs.assignments.length > 0 || buffs.missing.length > 0,
    // what is not counted: a buff that depends on something we cannot see, and one that adds nothing to another
    asides: [
      ...buffs.options.map((option) => ({
        id: option.id,
        label: option.name,
        title: option.name,
        gives: option.gives,
        numbers: option.numbers,
        after: `${COPY.ifLead}${nameOf(option.playerId)}${COPY.has}${option.needs}`
      })),
      ...buffs.duplicates.map((duplicate) => ({
        id: duplicate.id,
        label: duplicate.name,
        title: duplicate.name,
        gives: duplicate.gives,
        numbers: duplicate.numbers,
        after: ` (${nameOf(duplicate.playerId)})${COPY.sameAs}${duplicate.sameAs}${COPY.countedOnce}`
      }))
    ],
    missing: buffs.missing.map((buff) => ({
      id: buff.id,
      label: buff.name,
      title: buff.name,
      gives: buff.gives,
      numbers: buff.numbers,
      after: `: ${buff.reason}`
    })),
    providers: buffs.assignments.map((assignment) => ({
      id: assignment.playerId,
      name: nameOf(assignment.playerId),
      runs: assignment.buffs.map((buff, index) => ({
        id: buff.id,
        label: buffLabel(buff),
        title: buff.name,
        gives: buff.gives,
        numbers: buff.numbers,
        after: `${needsText(buff)}${index < assignment.buffs.length - 1 ? COPY.then : ""}`
      }))
    })),
    hasAssumed: buffs.assignments.some((assignment) =>
      assignment.buffs.some((buff) => buff.assumed)
    )
  };
}
