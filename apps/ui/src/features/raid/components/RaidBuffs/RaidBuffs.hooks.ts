import { classColour } from "@/lib/game/classes.colour";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import type {
  IBuffProvider,
  IRaidBuffsProps
} from "@/features/raid/components/RaidBuffs/RaidBuffs.types";
import {
  buffLabel,
  halvesOf,
  notesOf,
  sentenceOf
} from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

/** Each buff is a name that says what the buff does when pointed at, and the few words that follow it. */
export function useRaidBuffs({ buffs, players }: IRaidBuffsProps) {
  const playerOf = (id: string) => players.find((player) => player.id === id);
  const nameOf = (id: string) => playerOf(id)?.name ?? COPY.unknown;

  const providers: IBuffProvider[] = buffs.assignments.map((assignment) => {
    const player = playerOf(assignment.playerId);

    return {
      id: assignment.playerId,
      name: player?.name ?? COPY.unknown,
      // the name in the colour of its class, as in the line-up
      style:
        player === undefined ? undefined : { color: classColour(player.cls) },
      runs: assignment.buffs.map((buff) => ({
        id: buff.id,
        label: buffLabel(buff),
        title: buff.name,
        gives: buff.gives,
        numbers: buff.numbers,
        notes: notesOf(buff)
      }))
    };
  });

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
        notes: [
          sentenceOf(
            `${COPY.ifLead}${nameOf(option.playerId)}${COPY.has}${option.needs}`
          )
        ]
      })),
      ...buffs.duplicates.map((duplicate) => ({
        id: duplicate.id,
        label: duplicate.name,
        title: duplicate.name,
        gives: duplicate.gives,
        numbers: duplicate.numbers,
        notes: [
          sentenceOf(`${COPY.sameAs}${duplicate.sameAs}${COPY.countedOnce}`)
        ]
      }))
    ],
    missing: buffs.missing.map((buff) => ({
      id: buff.id,
      label: buff.name,
      title: buff.name,
      gives: buff.gives,
      numbers: buff.numbers,
      notes: [sentenceOf(buff.reason)]
    })),
    columns: halvesOf(providers)
  };
}
