import { useState } from "react";

import { useReserveBoard } from "@/features/raid/Raid.board.queries";
import { COPY } from "@/features/raid/components/ReserveBoard/ReserveBoard.constants";
import type {
  BoardMode,
  IReserveBoardProps,
  IReserveBoardView
} from "@/features/raid/components/ReserveBoard/ReserveBoard.types";
import {
  bossSections,
  itemsById,
  playerRows,
  summaryOf
} from "@/features/raid/components/ReserveBoard/ReserveBoard.utils";

/** Null until the reserves have arrived. */
export function useReserveBoardView({
  raidId,
  loot
}: IReserveBoardProps): IReserveBoardView | null {
  const { data: board } = useReserveBoard(raidId);
  const [mode, setMode] = useState<BoardMode>("boss");

  if (!board) {
    return null;
  }

  const known = itemsById(loot);
  const sections = bossSections(board, known, loot?.holds);
  const { players, without } = playerRows(board, known);
  const emptyText = board.locked ? COPY.noneLocked : COPY.none;
  const isEmpty = sections.length === 0;
  const isByPlayer = mode === "player";
  const withoutLabel = board.locked ? COPY.nothing : COPY.nothingYet;

  return {
    mode,
    isByBoss: mode === "boss",
    isByPlayer,
    hasPlayerList: isByPlayer && players.length > 0,
    // who has picked nothing: with the players, and whenever nobody has picked at all
    hasWithout: without.length > 0 && (isByPlayer || isEmpty),
    onByBoss: () => {
      setMode("boss");
    },
    onByPlayer: () => {
      setMode("player");
    },
    summary: summaryOf(board),
    emptyText: isEmpty ? emptyText : null,
    sections,
    players,
    without,
    withoutLabel: `${withoutLabel}${COPY.separator}${String(without.length)}`
  };
}
