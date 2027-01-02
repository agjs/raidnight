import { type ChangeEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSpecs } from "@/lib/catalog/Catalog.queries";
import type { IPlayerProfile } from "@/lib/character/Character.types";
import { useMembers, usePlayers } from "@/lib/community/Community.queries";
import { permissionsOf } from "@/lib/community/permissions";
import { useSession } from "@/lib/session/Session.queries";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import {
  FEW_PLAYERS,
  FILTERS
} from "@/features/lead/components/Players/Players.constants";
import type {
  IPlayersEntry,
  IPlayersFilterView,
  IPlayersView,
  TStandingFilter
} from "@/features/lead/components/Players/Players.types";
import {
  buildEntries,
  filterLabel,
  toRowView,
  visibleEntries
} from "@/features/lead/components/Players/Players.utils";

interface IPlayersQueryState {
  query: string;
  setQuery: (value: string) => void;
  filter: TStandingFilter;
  setFilter: (value: TStandingFilter) => void;
}

/** The search text and the standing filter the leader has typed or picked. */
export function usePlayersQuery(): IPlayersQueryState {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TStandingFilter>("all");

  return { query, setQuery, filter, setFilter };
}

function buildFilterViews(
  current: TStandingFilter,
  onPick: (filter: TStandingFilter) => void
): IPlayersFilterView[] {
  return FILTERS.map((key) => ({
    key,
    label: filterLabel(key),
    isOn: current === key,
    onSelect: () => {
      onPick(key);
    }
  }));
}

/** The roster for the Players page, or undefined until everything it needs has loaded. */
export function usePlayersView(): IPlayersView | undefined {
  const { data: session } = useSession();
  const lead = permissionsOf(session).lead;
  const { data: players } = usePlayers();
  const { data: specs } = useSpecs();
  const { data: members } = useMembers(lead);
  const { query, setQuery, filter, setFilter } = usePlayersQuery();
  const navigate = useNavigate();

  if (!players || (lead && !members)) {
    return undefined;
  }

  const openPlayer = (player: IPlayerProfile) => {
    void navigate(playerPath(player));
  };

  const entries: IPlayersEntry[] = buildEntries(
    players,
    members ?? [],
    specs ?? []
  );
  const shown = visibleEntries(entries, query, filter);

  const onQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return {
    lead,
    choosesLookingFor: permissionsOf(session).plan,
    listCount: shown.length,
    showSearch: entries.length > FEW_PLAYERS,
    showFilters: lead && entries.length > FEW_PLAYERS,
    query,
    onQueryChange,
    filters: buildFilterViews(filter, setFilter),
    isEmpty: shown.length === 0,
    rows: shown.map((entry) =>
      toRowView(entry, () => {
        openPlayer(entry.player);
      })
    )
  };
}
