import { useState } from "react";

import { useAssignable } from "@/features/raid/Raid.queries";
import {
  COPY,
  FOR_GROUP
} from "@/features/raid/components/TeamPickDialog/TeamPickDialog.constants";
import type {
  ITeamPickDialogProps,
  ITeamPickDialogView
} from "@/features/raid/components/TeamPickDialog/TeamPickDialog.types";
import { sectionsFor } from "@/features/raid/components/TeamPickDialog/TeamPickDialog.utils";

export function useTeamPickDialog({
  place,
  teams,
  aside,
  onPick
}: ITeamPickDialogProps): ITeamPickDialogView {
  const [query, setQuery] = useState("");
  const others = useAssignable(place.team.raidId, place.group ?? undefined);
  const sections = sectionsFor(
    place,
    { teams, aside, others: others.data ?? [] },
    query
  );
  const emptyNote = others.isPending ? COPY.finding : COPY.nobody;

  return {
    title: `${place.group === null ? COPY.addTo : FOR_GROUP[place.group]}${place.team.letter}`,
    query,
    onQueryChange: (event) => {
      setQuery(event.target.value);
    },
    sections: sections.map((section) => ({
      title: section.title,
      rows: section.rows.map((row) => ({
        ...row,
        onSelect: () => {
          onPick(row.id);
        }
      }))
    })),
    note: sections.length === 0 ? emptyNote : null
  };
}
