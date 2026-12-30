import type { IEntryWaiting } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/EntryList/EntryList.constants";

/*
 * What a leader needs to know, and no more: who cannot enter, and whose quests the game was never asked about.
 * Those who are known not to be attuned come first. A kind with nobody in it is left out.
 */
export function entryGroups(
  waiting: IEntryWaiting[]
): { label: string; players: IEntryWaiting[] }[] {
  return [
    { label: COPY.notDone, players: waiting.filter((player) => player.read) },
    { label: COPY.unread, players: waiting.filter((player) => !player.read) }
  ].filter((group) => group.players.length > 0);
}
