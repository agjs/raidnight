import type { IPlayerProfile } from "@/lib/character/Character.types";
import type { IMember } from "@/lib/community/Community.types";
import { formatInt } from "@/lib/format/format";
import type { ISpec } from "@/lib/game/Game.types";
import { ROLE_NAME, roleOfSpec } from "@/lib/game/specs";

import type { MarkTone } from "@/components/ui/Mark/Mark.types";

import {
  COPY,
  ROLE_ORDER
} from "@/features/lead/components/Players/Players.constants";
import type {
  IPlayersEntry,
  IPlayersRecordView,
  IPlayersRowView,
  TStandingFilter
} from "@/features/lead/components/Players/Players.types";

export function specNameOf(specs: ISpec[], specId: string): string {
  const found = specs.find((spec) => spec.id === specId);

  return found?.name ?? "";
}

function roleRank(specId: string): number {
  return ROLE_ORDER.indexOf(roleOfSpec(specId));
}

/** Tanks first, then healers, melee and ranged; players with the same role by name. */
function compareRoster(a: IPlayerProfile, b: IPlayerProfile): number {
  const byRole = roleRank(a.spec) - roleRank(b.spec);

  if (byRole !== 0) {
    return byRole;
  }

  return a.name.localeCompare(b.name);
}

export function sortByRoleThenName(
  players: IPlayerProfile[]
): IPlayerProfile[] {
  return [...players].sort(compareRoster);
}

export function buildEntries(
  players: IPlayerProfile[],
  members: IMember[],
  specs: ISpec[]
): IPlayersEntry[] {
  const records = new Map(members.map((member) => [member.id, member]));

  return sortByRoleThenName(players).map((player) => ({
    player,
    member: records.get(player.characterId),
    specName: specNameOf(specs, player.spec),
    secondName: specNameOf(specs, player.secondSpec ?? ""),
    roleName: ROLE_NAME[roleOfSpec(player.spec)]
  }));
}

export function matchesSearch(entry: IPlayersEntry, query: string): boolean {
  const terms = [
    entry.player.name,
    entry.player.surname,
    entry.player.cls,
    entry.specName,
    entry.secondName,
    entry.roleName,
    entry.player.realName ?? ""
  ];

  return terms.some((term) => term.toLowerCase().includes(query));
}

export function matchesFilter(
  entry: IPlayersEntry,
  filter: TStandingFilter
): boolean {
  if (filter === "all") {
    return true;
  }

  return entry.member?.standing === filter;
}

/** The rows the list shows: the standing filter, then the search. */
export function visibleEntries(
  entries: IPlayersEntry[],
  query: string,
  filter: TStandingFilter
): IPlayersEntry[] {
  const trimmed = query.trim().toLowerCase();

  return entries.filter(
    (entry) =>
      matchesFilter(entry, filter) &&
      (trimmed.length === 0 || matchesSearch(entry, trimmed))
  );
}

export function filterLabel(filter: TStandingFilter): string {
  if (filter === "all") {
    return COPY.all;
  }

  return filter;
}

// The gear score the game's addons show; a dash until every worn item's level is known.
export function gearTextOf(
  gear: number | undefined,
  score: number | null | undefined
): string {
  if (gear !== undefined && gear !== 0) {
    return formatInt(gear);
  }

  if (score !== undefined && score !== null && score !== 0) {
    return formatInt(score);
  }

  return COPY.none;
}

export function roleLineOf(roleName: string, secondName: string): string {
  if (secondName !== "") {
    return `${roleName}${COPY.offSpec}${secondName}`;
  }

  return roleName;
}

export function playsTextOf(specName: string, cls: string): string {
  return [specName, cls].filter((part) => part !== "").join(" ");
}

export function toneOf(member: IMember): MarkTone {
  if (member.standing === "Core") {
    return "g";
  }

  if (member.standing === "New") {
    return "n";
  }

  return "";
}

export function pinTextOf(pin: IMember["pin"]): string | null {
  if (pin === "in") {
    return COPY.pinnedIn;
  }

  if (pin === "out") {
    return COPY.pinnedOut;
  }

  return null;
}

export function recordOf(member: IMember): IPlayersRecordView {
  const attendance =
    member.of === 0 ? null : { attended: member.attended, of: member.of };

  return {
    attendance,
    noShows: member.noShows,
    benched: member.benched,
    standing: member.standing,
    tone: toneOf(member),
    pinText: pinTextOf(member.pin)
  };
}

/** The face the row shows: the game's avatar when there is one, else the class emblem (an empty address counts as none). */
export function avatarUrlOf(
  avatarUrl: string | null | undefined
): string | null {
  if (avatarUrl === undefined || avatarUrl === null || avatarUrl === "") {
    return null;
  }

  return avatarUrl;
}

/** The real name under the player's name, or null when there is none (an empty one shows nothing, as before). */
export function realNameOf(realName: string | null | undefined): string | null {
  if (realName === undefined || realName === null || realName === "") {
    return null;
  }

  return realName;
}

export function toRowView(
  entry: IPlayersEntry,
  onOpen: () => void
): IPlayersRowView {
  const { player, member } = entry;

  return {
    key: player.characterId,
    characterId: player.characterId,
    name: player.name,
    surname: player.surname,
    realName: realNameOf(player.realName),
    verified: player.verified === true,
    cls: player.cls,
    avatarUrl: avatarUrlOf(player.game?.avatarUrl),
    playsText: playsTextOf(entry.specName, player.cls),
    roleLine: roleLineOf(entry.roleName, entry.secondName),
    gearText: gearTextOf(member?.gear, player.game?.score),
    record: member === undefined ? null : recordOf(member),
    onOpen
  };
}
