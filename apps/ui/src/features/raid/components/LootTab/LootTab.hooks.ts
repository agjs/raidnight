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

import { useIsPhone } from "@/hooks/useIsPhone.hooks";

import { useReserveBoard } from "@/features/raid/Raid.board.queries";
import type { ILootNavItem } from "@/features/raid/components/LootNav/index";
import {
  BOARD_ICON,
  COPY,
  FILTERS,
  KIND_ICONS,
  PICK_ICON
} from "@/features/raid/components/LootTab/LootTab.constants";
import type {
  ILootTabProps,
  ILootTabView
} from "@/features/raid/components/LootTab/LootTab.types";
import {
  reserveCount,
  sectionsOf,
  shownRows
} from "@/features/raid/components/LootTab/LootTab.utils";
import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export function useLootTab({
  plan,
  loot,
  character,
  reserves,
  canHold,
  opensOnReserves
}: ILootTabProps): ILootTabView | null {
  const { data: specs } = useSpecs();
  const { data: board } = useReserveBoard(plan.raid.id);
  // whoever still has a reserve to make comes to pick; after that leaders and helpers come to see who reserved what
  const hasPicksLeft = reserves.picks.length < reserves.limit;
  const [isBoard, setBoard] = useState(
    reserves.locked || (opensOnReserves && !hasPicksLeft)
  );
  const [filter, setFilter] = useState<LootFilter>("suggested");
  const [holding, setHolding] = useState<LootRow | null>(null);
  const [selling, setSelling] = useState<LootRow | null>(null);
  const [kind, setKind] = useState<KindId>("all");
  const [viewMode, setViewMode] = useState<LootViewMode>("cards");
  const [query, setQuery] = useState("");
  const isPhone = useIsPhone();

  const rows = useMemo(() => (loot ? rowsOf(loot) : []), [loot]);

  if (!loot || !specs) {
    return null;
  }

  const spec = specs.find((candidate) => candidate.id === character.spec);
  // a search looks through every item of the raid, whatever list is open: a name typed is a name wanted
  const isSearching = query.trim() !== "";
  const inFilter = isSearching ? rows : rowsFor(rows, filter);
  // the short lists (best in slot, suggested) are not the whole table: say how many more there are, and open them
  const hidden =
    isSearching || (filter !== "bis" && filter !== "suggested")
      ? 0
      : rowsFor(rows, "usable").length - inFilter.length;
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
  // the two things this tab is for, side by side: picking your own loot, and reading everyone's reserves
  const modes = [
    {
      key: "pick",
      label: reserves.locked ? COPY.browse : COPY.pick,
      icon: PICK_ICON,
      count: null,
      isOn: !isBoard,
      onSelect: () => {
        setBoard(false);
      }
    },
    {
      key: "board",
      label: COPY.board,
      icon: BOARD_ICON,
      count: reserveCount(board),
      isOn: isBoard,
      onSelect: () => {
        setBoard(true);
      }
    }
  ] as const;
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
    isBoard,
    modes,
    filterItems,
    kindItems: [allKinds, ...oneKind],
    pickedText: `${String(reserves.picks.length)} ${COPY.of} ${String(reserves.limit)}`,
    query,
    onQueryChange: setQuery,
    // a card fills half a phone screen, so a phone always gets the list
    viewMode: isPhone ? "list" : viewMode,
    onViewModeChange: setViewMode,
    loot,
    rows,
    filter,
    specName: `${spec?.name ?? ""} ${character.cls}`.trim(),
    sections: sectionsOf(shown, plan.bosses, kind, filter),
    emptyText: isSearching ? COPY.noMatch : COPY.nothing,
    more:
      hidden > 0
        ? {
            text: `${String(hidden)}${COPY.moreToReserve}`,
            onShow: () => {
              setKind("all");
              setFilter("usable");
            }
          }
        : null,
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
