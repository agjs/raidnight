import { ROLE_NAME } from "@/lib/game/specs";

import type { IAssignable } from "@/features/raid/Raid.types";
import {
  COPY,
  GROUP_NAME
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.constants";
import type { IOpenPlace } from "@/features/raid/components/LineUp/LineUpEdit.types";

/** Which place is being filled: the row of the line-up, or the in-game group, on the boss shown. */
export function placeLine(place: IOpenPlace, bossName: string): string {
  if (place.party !== undefined) {
    return `${COPY.group}${String(place.party)}${COPY.on}${bossName}`;
  }

  const what =
    place.group === undefined ? COPY.anyRole : GROUP_NAME[place.group];

  return `${what}${COPY.on}${bossName}`;
}

/** What the open place does when pressed, for a screen reader. */
export function openPlaceLabel(place: IOpenPlace): string {
  if (place.party !== undefined) {
    return `${COPY.signUpInGroup}${String(place.party)}`;
  }

  return `${COPY.signUpAs}${(place.group === undefined ? COPY.anyRole : GROUP_NAME[place.group]).toLowerCase()}`;
}

/** Class and role in one line; a role the player did not list is said. */
export function metaOf(player: IAssignable): string {
  const base = `${player.cls} · ${ROLE_NAME[player.role].toLowerCase()}`;

  return player.listed ? base : `${base}${COPY.notListed}`;
}

/** The players whose name holds what was typed, in the order they came. */
export function filterByName(
  players: IAssignable[],
  query: string
): IAssignable[] {
  const wanted = query.trim().toLowerCase();

  return wanted === ""
    ? players
    : players.filter((player) => player.name.toLowerCase().includes(wanted));
}

/** The line shown in place of the list, or null when there are players to show. */
export function noteOf(state: {
  isPending: boolean;
  isError: boolean;
  total: number;
  shown: number;
}): string | null {
  if (state.isPending) {
    return COPY.finding;
  }

  if (state.isError) {
    return COPY.failed;
  }

  if (state.total === 0) {
    return COPY.nobody;
  }

  return state.shown === 0 ? COPY.noMatch : null;
}
