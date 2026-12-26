import type { IPlayerProfile } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import { classColour } from "@/lib/game/classes";
import { ROLE_NAME, roleOfSpec } from "@/lib/game/specs";

import {
  MAX_PROFESSIONS_SHOWN,
  ROLE_ORDER,
  SUBTITLE_SEPARATOR
} from "@/components/core/PlayerList/PlayerList.constants";
import type {
  IPlayerListRowView,
  RankedPlayer
} from "@/components/core/PlayerList/PlayerList.types";
import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

/** A value that is there and not empty. */
function isPresent(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}

export function roleRank(specId: string): number {
  return ROLE_ORDER.indexOf(roleOfSpec(specId));
}

/** Tanks first; within a role, by name. */
export function comparePlayersByRole(a: RankedPlayer, b: RankedPlayer): number {
  const byRole = roleRank(a.spec) - roleRank(b.spec);

  if (byRole !== 0) {
    return byRole;
  }

  return a.name.localeCompare(b.name);
}

/** "Beast Mastery · Hunter · Ranged", with the spec name left out when the list does not know it. */
export function playerSubtitle(
  specName: string | undefined,
  cls: string,
  roleName: string
): string {
  return [specName, cls, roleName].filter(isPresent).join(SUBTITLE_SEPARATOR);
}

export function buildPlayerRows(
  players: IPlayerProfile[],
  specs: ISpec[] | undefined
): IPlayerListRowView[] {
  const knownSpecs = specs ?? [];

  return [...players].sort(comparePlayersByRole).map((player) => {
    const avatar = player.game?.avatarUrl;

    return {
      characterId: player.characterId,
      to: playerPath(player),
      avatarUrl: isPresent(avatar) ? avatar : null,
      cls: player.cls,
      colour: classColour(player.cls),
      name: player.name,
      surname: player.surname,
      verified: player.verified === true,
      subtitle: playerSubtitle(
        knownSpecs.find((spec) => spec.id === player.spec)?.name,
        player.cls,
        ROLE_NAME[roleOfSpec(player.spec)]
      ),
      professions: player.professions
        .slice(0, MAX_PROFESSIONS_SHOWN)
        .map((profession) => ({ name: profession.name }))
    };
  });
}
