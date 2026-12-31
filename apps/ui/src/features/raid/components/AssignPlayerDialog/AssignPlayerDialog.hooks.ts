import { useState } from "react";

import { useToast } from "@/components/ui/Toast/index";

import { useAssignToRaidMutation } from "@/features/raid/Raid.assign.mutations";
import { useAssignable } from "@/features/raid/Raid.queries";
import type {
  IAssignPlayerDialogProps,
  IAssignPlayerDialogView
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.types";
import {
  filterByName,
  metaOf,
  noteOf,
  placeLine
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.utils";
import { sentence } from "@/features/raid/components/LineUp/LineUpEdit.utils";

export function useAssignPlayerDialog({
  raidId,
  bossIndex,
  bossName,
  place,
  onClose
}: IAssignPlayerDialogProps): IAssignPlayerDialogView {
  const [query, setQuery] = useState("");
  const [isTentative, setTentative] = useState(false);
  const players = useAssignable(raidId, place.group);
  const assign = useAssignToRaidMutation();
  const toast = useToast();
  const everyone = players.data ?? [];
  const shown = filterByName(everyone, query);

  return {
    placeLine: placeLine(place, bossName),
    query,
    onQueryChange: (event) => {
      setQuery(event.target.value);
    },
    note: noteOf({
      isPending: players.isPending,
      isError: players.isError,
      total: everyone.length,
      shown: shown.length
    }),
    rows: shown.map((player) => ({
      id: player.characterId,
      name: player.name,
      role: player.role,
      meta: metaOf(player),
      onSelect: () => {
        const where = { ...place, tentative: isTentative };

        assign.mutate([raidId, player.characterId, bossIndex, where], {
          onSuccess: (result) => {
            toast(result.summary);
            onClose();
          },
          onError: (error) => {
            toast(sentence(error.message));
          }
        });
      }
    })),
    isTentative,
    onToggleTentative: () => {
      setTentative((value) => !value);
    },
    onClose
  };
}
