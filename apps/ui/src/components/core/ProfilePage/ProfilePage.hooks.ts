import type { IPlayerProfile } from "@/lib/character/Character.types";
import { usePlayers } from "@/lib/community/Community.queries";

import { COPY } from "@/components/core/ProfilePage/ProfilePage.constants";
import type {
  IProfilePageProps,
  IProfilePageView,
  IProfileTalentView
} from "@/components/core/ProfilePage/ProfilePage.types";
import {
  communityHeading,
  formatItemLevel,
  formatScore,
  hasText,
  playerPath,
  talentTreesText
} from "@/components/core/ProfilePage/ProfilePage.utils";

/** The talents shown on a page: the one being played, and the second spec when there is one. */
function pageTalents(game: IPlayerProfile["game"]): IProfileTalentView[] {
  return (game?.talents ?? []).map((talent) => ({
    key: `${String(talent.active)}:${talentTreesText(talent)}`,
    label: talent.active ? COPY.talents : COPY.secondSpec,
    text: talentTreesText(talent)
  }));
}

export function useProfilePageView({
  profile,
  community,
  own
}: IProfilePageProps): IProfilePageView {
  const game = profile.game;
  const gear = game?.gear ?? [];
  const score = game?.score;
  const itemLevel = game?.itemLevel;

  return {
    hasGear: gear.length > 0,
    gear,
    readAt: hasText(game?.readAt) ? game.readAt : null,
    communityTitle: communityHeading(community),
    scoreText:
      score === null || score === undefined ? null : formatScore(score),
    // shown only beside a score: on its own the number says little
    itemLevelText:
      score === null ||
      score === undefined ||
      itemLevel === null ||
      itemLevel === undefined
        ? null
        : formatItemLevel(itemLevel),
    talents: pageTalents(game),
    showVerifyLink: own === true && profile.verified !== true
  };
}

/** The address of a player's profile by their character's id, or null while the players are not known. */
export function useProfilePathOf(): (characterId: string) => string | null {
  const { data: everyone } = usePlayers();

  return (characterId) => {
    const player = everyone?.find(
      (candidate) => candidate.characterId === characterId
    );

    return player === undefined ? null : playerPath(player);
  };
}
