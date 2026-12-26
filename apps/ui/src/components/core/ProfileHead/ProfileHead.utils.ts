import { classColour } from "@/lib/game/classes";
import { ROLE_NAME, roleOfSpec } from "@/lib/game/specs";

import type {
  IProfileHeadView,
  ProfileHeadSource
} from "@/components/core/ProfileHead/ProfileHead.types";
import {
  COPY,
  SEPARATOR
} from "@/components/core/ProfilePage/ProfilePage.constants";
import { hasText } from "@/components/core/ProfilePage/ProfilePage.utils";

/**
 * The words and the cover art of a profile heading. The spec names come from the game's list and may be unknown.
 */
export function profileHeadLines(
  profile: ProfileHeadSource,
  specName: string | undefined,
  secondName: string | undefined,
  avatarUrl: string | null
): IProfileHeadView {
  const role = ROLE_NAME[roleOfSpec(profile.spec)];
  const goesBy = hasText(profile.realName)
    ? `${COPY.goesBy} ${profile.realName}`
    : null;
  const about = hasText(profile.about) ? profile.about : null;
  const alsoPlays = hasText(secondName)
    ? `${COPY.alsoPlays} ${secondName}`
    : null;

  return {
    avatarUrl,
    nameColour: classColour(profile.cls),
    drawerLine: [profile.cls, specName, role].filter(hasText).join(SEPARATOR),
    heroClassLine: `${[specName, profile.cls].filter(hasText).join(" ")}${SEPARATOR}${role}`,
    heroLine2: [alsoPlays, profile.region, profile.faction]
      .filter(hasText)
      .join(SEPARATOR),
    coverArt: `cover-${profile.cover}`,
    saying:
      goesBy === null && about === null
        ? null
        : {
            goesBy,
            joiner: goesBy !== null && about !== null ? SEPARATOR : "",
            about
          }
  };
}
