import {
  type IEntryChain,
  type IEntryProgress,
  type IEntryQuests,
} from "./raid-entry.types";

/** The chain for a character's faction, as characters store it ("Horde"). Null for a word that is neither. */
export function chainFor(
  quests: IEntryQuests,
  faction: string
): IEntryChain | null {
  switch (faction.toLowerCase()) {
    case "alliance":
      return quests.alliance;
    case "horde":
      return quests.horde;
    default:
      return null;
  }
}

/** How far a character is. The last quest alone settles it: a gap earlier in the game's list does not undo it. */
export function entryProgressOf(
  chain: IEntryChain,
  completed: ReadonlySet<number>
): IEntryProgress {
  const last = chain.quests.at(-1);

  return {
    finished: last !== undefined && completed.has(last),
    questsDone: chain.quests.filter((quest) => completed.has(quest)).length,
    questsTotal: chain.quests.length,
  };
}
