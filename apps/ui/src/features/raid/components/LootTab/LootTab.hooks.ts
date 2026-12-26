import { useMemo, useState } from "react";

import { useSpecs } from "@/lib/catalog/Catalog.queries";
import {
  KIND_LABELS,
  type KindId,
  type LootFilter,
  type LootRow,
  kindCounts,
  rowsFor,
  rowsOf
} from "@/lib/loot/loot";

import type { ILootNavItem } from "@/features/raid/components/LootNav/index";
import {
  COPY,
  FILTERS,
  KIND_ICONS
} from "@/features/raid/components/LootTab/LootTab.constants";
import type {
  ILootTabProps,
  ILootTabView
} from "@/features/raid/components/LootTab/LootTab.types";
import {
  sectionsOf,
  shownRows
} from "@/features/raid/components/LootTab/LootTab.utils";
import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export function useLootTab({
  plan,
  loot,
  character,
  reserves,
  canHold
}: ILootTabProps): ILootTabView | null {
  const { data: specs } = useSpecs();
  const [filter, setFilter] = useState<LootFilter>("suggested");
  const [holding, setHolding] = useState<LootRow | null>(null);
  const [selling, setSelling] = useState<LootRow | null>(null);
  const [kind, setKind] = useState<KindId>("all");
  const [viewMode, setViewMode] = useState<LootViewMode>("cards");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => (loot ? rowsOf(loot) : []), [loot]);

  if (!loot || !specs) {
    return null;
  }

  const spec = specs.find((candidate) => candidate.id === character.spec);
  const inFilter = rowsFor(rows, filter);
  const shown = shownRows(inFilter, kind, query);
  const filterItems: ILootNavItem[] = FILTERS.map((option) => ({
    key: option.id,
    label: option.label,
    icon: option.icon,
    count: rowsFor(rows, option.id).length,
    isOn: filter === option.id,
    onSelect: () => {
      setFilter(option.id);
    }
  }));
  const allKinds: ILootNavItem = {
    key: "all",
    label: COPY.allKinds,
    icon: KIND_ICONS.all,
    count: inFilter.length,
    isOn: kind === "all",
    onSelect: () => {
      setKind("all");
    }
  };
  const oneKind: ILootNavItem[] = kindCounts(inFilter).map((entry) => ({
    key: entry.kind,
    label: KIND_LABELS[entry.kind],
    icon: KIND_ICONS[entry.kind],
    count: entry.count,
    isOn: kind === entry.kind,
    onSelect: () => {
      setKind(entry.kind);
    }
  }));

  return {
    filterItems,
    kindItems: [allKinds, ...oneKind],
    query,
    onQueryChange: setQuery,
    viewMode,
    onViewModeChange: setViewMode,
    loot,
    rows,
    filter,
    specName: `${spec?.name ?? ""} ${character.cls}`.trim(),
    sections: sectionsOf(shown, plan.bosses, kind, filter),
    emptyText: query.trim() === "" ? COPY.nothing : COPY.noMatch,
    rowContext: {
      raidId: plan.raid.id,
      cls: character.cls,
      reserves,
      loot,
      you: plan.players.find((player) => player.isYou)?.id ?? null,
      holdable: canHold,
      onHold: setHolding,
      onSell: setSelling
    },
    selling,
    holding,
    isConfirmed: plan.raid.status === "confirmed",
    onCloseSale: () => {
      setSelling(null);
    },
    onCloseHold: () => {
      setHolding(null);
    }
  };
}
