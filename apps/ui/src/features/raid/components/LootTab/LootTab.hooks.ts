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
  KIND_ICONS
} from "@/features/raid/components/LootTab/LootTab.constants";
import type {
  ILootTabProps,
  ILootTabView
} from "@/features/raid/components/LootTab/LootTab.types";
import {
  reserveCount,
  sectionsOf,
  shownRows,
  withoutOwned
} from "@/features/raid/components/LootTab/LootTab.utils";
import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export function useLootTab({
  plan,
  loot,
  character,
  reserves,
  canHold,
  opensOnReserves,
  onToggleOwned
}: ILootTabProps): ILootTabView | null {
  const { data: specs } = useSpecs();
  const { data: board } = useReserveBoard(plan.raid.id);
  // leaders and helpers come here to see who reserved what; a member comes to pick, until reserves lock
  const [isBoard, setBoard] = useState(opensOnReserves || reserves.locked);
  const [filter, setFilter] = useState<LootFilter>("suggested");
  const [holding, setHolding] = useState<LootRow | null>(null);
  const [selling, setSelling] = useState<LootRow | null>(null);
  const [kind, setKind] = useState<KindId>("all");
  const [viewMode, setViewMode] = useState<LootViewMode>("cards");
  const [showOwned, setShowOwned] = useState(false);
  const [query, setQuery] = useState("");
  const isPhone = useIsPhone();

  const allRows = useMemo(() => (loot ? rowsOf(loot) : []), [loot]);

  if (!loot || !specs) {
    return null;
  }

  const unowned = withoutOwned(allRows, loot, reserves.picks);
  const rows = showOwned ? allRows : unowned;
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
  const matching = isSearching ? allRows : rowsFor(allRows, filter);
  const candidates = shownRows(matching, kind, query);
  const ownedCount =
    candidates.length - withoutOwned(candidates, loot, reserves.picks).length;
  const filterItems: ILootNavItem[] = FILTERS.map((option) => ({
    key: option.id,
    label: option.label,
    icon: option.icon,
    count: rowsFor(rows, option.id).length,
    isOn: !isBoard && filter === option.id,
    onSelect: () => {
      setBoard(false);
      setFilter(option.id);
    }
  }));
  const boardItem: ILootNavItem = {
    key: "board",
    label: COPY.board,
    icon: BOARD_ICON,
    count: reserveCount(board),
    isOn: isBoard,
    onSelect: () => {
      setBoard(true);
    }
  };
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
  const oneKind: ILootNavItem[] = kindCounts(inFilter, kind).map((entry) => ({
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
    filterItems: [boardItem, ...filterItems],
    kindItems: isBoard ? [] : [allKinds, ...oneKind],
    pickedText: `${String(reserves.picks.length)} ${COPY.of} ${String(reserves.limit)}`,
    query,
    onQueryChange: setQuery,
    owned: {
      count: ownedCount,
      shown: showOwned,
      onToggle: () => {
        setShowOwned(!showOwned);
      }
    },
    // a card fills half a phone screen, so a phone always gets the list
    viewMode: isPhone ? "list" : viewMode,
    onViewModeChange: setViewMode,
    loot,
    rows: allRows,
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
      onToggleOwned:
        onToggleOwned &&
        ((id) => {
          if (!loot.markedOwned?.has(id)) {
            setShowOwned(false);
          }

          onToggleOwned(id);
        }),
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
