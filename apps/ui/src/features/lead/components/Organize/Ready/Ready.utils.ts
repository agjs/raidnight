import { READY_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type {
  IReadinessPlayer,
  IReadyRow,
  IReadyView,
  IRichPart
} from "@/features/lead/components/Organize/Organize.types";
import {
  boldPart,
  isKnownClass,
  isKnownRole,
  plainPart
} from "@/features/lead/components/Organize/Organize.utils";

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** What is true of everyone is said once. Only shown when there are more than two players to compare. */
export function sharedFlags(players: IReadinessPlayer[]): string[] {
  if (players.length <= 2) {
    return [];
  }

  const first = players[0];

  if (first === undefined) {
    return [];
  }

  return first.flags.filter((flag) =>
    players.every((player) => player.flags.includes(flag))
  );
}

/** One row per player with something to sort out, leaving out what everyone shares. */
export function readyRows(
  players: IReadinessPlayer[],
  shared: string[]
): IReadyRow[] {
  return players
    .map((player) => ({
      key: player.characterId,
      name: player.name,
      cls: isKnownClass(player.cls) ? player.cls : null,
      role: isKnownRole(player.role) ? player.role : null,
      flags: player.flags.filter((flag) => !shared.includes(flag))
    }))
    .filter((row) => row.flags.length > 0)
    .map((row) => ({
      key: row.key,
      name: row.name,
      cls: row.cls,
      role: row.role,
      flags: row.flags.join(" · ")
    }));
}

/** The state line: what everyone shares, then how many players stand out. */
export function readyState(
  playerCount: number,
  shared: string[],
  rowCount: number
): IRichPart[] {
  if (playerCount === 0) {
    return [plainPart(READY_COPY.shows)];
  }

  if (rowCount === 0 && shared.length === 0) {
    return [boldPart(READY_COPY.looksReady)];
  }

  const parts: IRichPart[] = [];

  if (shared.length > 0) {
    const sharedText = shared.map(lowerFirst).join(", ");

    parts.push(boldPart(READY_COPY.everyone), plainPart(` ${sharedText}. `));
  }

  if (rowCount > 0) {
    const verb = rowCount === 1 ? READY_COPY.has : READY_COPY.have;

    parts.push(
      boldPart(`${String(rowCount)} of ${String(playerCount)}`),
      plainPart(` ${verb} ${READY_COPY.somethingMore}`)
    );
  } else {
    parts.push(plainPart(READY_COPY.nothingElse));
  }

  return parts;
}

export function readyView(players: IReadinessPlayer[]): IReadyView {
  const active = players.filter((player) => !player.benched);
  const shared = sharedFlags(active);
  const rows = readyRows(active, shared);

  return {
    state: readyState(active.length, shared, rows.length),
    how: active.length > 0 ? READY_COPY.plainFacts : null,
    rows,
    hasRows: rows.length > 0
  };
}
