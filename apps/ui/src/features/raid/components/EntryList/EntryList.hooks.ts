import { useProfilePathOf } from "@/components/core/ProfilePage/ProfilePage.hooks";

import { COPY } from "@/features/raid/components/EntryList/EntryList.constants";
import type {
  IEntryListProps,
  IEntryListViewProps
} from "@/features/raid/components/EntryList/EntryList.types";
import { entryGroups } from "@/features/raid/components/EntryList/EntryList.utils";

export function useEntryList({
  waiting
}: IEntryListProps): IEntryListViewProps {
  const profilePathOf = useProfilePathOf();

  return {
    heading: `${COPY.heading}${String(waiting.length)}`,
    groups: entryGroups(waiting).map((group) => ({
      label: group.label,
      players: group.players.map((player) => ({
        id: player.id,
        name: player.name,
        to: profilePathOf(player.id)
      }))
    }))
  };
}
