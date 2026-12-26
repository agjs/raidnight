import type { IPlayerProfile } from "@/lib/character/Character.types";

import type {
  IProfileDrawerTalentView,
  IProfileDrawerView
} from "@/components/core/ProfileDrawer/ProfileDrawer.types";
import { COPY } from "@/components/core/ProfilePage/ProfilePage.constants";
import {
  hasText,
  sinceText,
  talentTreesText
} from "@/components/core/ProfilePage/ProfilePage.utils";

/** The talents in a drawer: the one being played, and the second spec when there is one. */
function drawerTalents(
  game: IPlayerProfile["game"]
): IProfileDrawerTalentView[] {
  return (game?.talents ?? []).map((talent) => ({
    key: `${String(talent.active)}:${talentTreesText(talent)}`,
    label: talent.active ? COPY.playingNow : COPY.secondSpec,
    text: talentTreesText(talent)
  }));
}

export function useProfileDrawerView(
  profile: IPlayerProfile
): IProfileDrawerView {
  const goesBy = hasText(profile.realName)
    ? `${COPY.goesBy} ${profile.realName}`
    : null;
  const about = hasText(profile.about) ? profile.about : null;

  return {
    goesBy,
    about,
    showAbout: goesBy !== null || about !== null,
    showMembership: sinceText(profile.memberSince) !== null,
    talents: drawerTalents(profile.game)
  };
}
