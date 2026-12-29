import { communityPath } from "@/lib/community/community";
import { raidOr } from "@/lib/raid/entry";

import type { IInviteCheck } from "@/features/auth/Auth.types";
import {
  JOIN_COPY,
  JOIN_ICONS
} from "@/features/auth/components/Join/Join.constants";
import type { IJoinStepView } from "@/features/auth/components/Join/Join.types";

/** How many players already raid in the community, as the invite page words it. */
export function memberLine(members: number): string {
  if (members > 1) {
    return `${String(members)} players raid here, around when each is free.`;
  }

  return JOIN_COPY.noMembersLine;
}

/** The description line is shown only when the community has written one. */
export function aboutText(about: string | null | undefined): string | null {
  if (about === undefined || about === null || about === "") {
    return null;
  }

  return about;
}

export function invalidHeading(expired: boolean): string {
  if (expired) {
    return JOIN_COPY.expired;
  }

  return JOIN_COPY.noLongerWorks;
}

/** The steps under the heading. A visitor signs in first; a known player skips making a character. */
export function buildJoinSteps(
  signedIn: boolean,
  known: boolean
): IJoinStepView[] {
  const steps: IJoinStepView[] = [];

  if (!signedIn) {
    steps.push({
      icon: JOIN_ICONS.signIn,
      title: JOIN_COPY.signInTitle,
      text: JOIN_COPY.signInText
    });
  }

  if (known) {
    steps.push({
      icon: JOIN_ICONS.character,
      title: JOIN_COPY.characterKeptTitle,
      text: JOIN_COPY.characterKeptText
    });
  } else {
    steps.push({
      icon: JOIN_ICONS.makeCharacter,
      title: JOIN_COPY.makeCharacterTitle,
      text: JOIN_COPY.makeCharacterText
    });
  }

  if (!known) {
    steps.push({
      icon: JOIN_ICONS.sayWhen,
      title: JOIN_COPY.sayWhenTitle,
      text: JOIN_COPY.sayWhenText
    });
  }

  steps.push({
    icon: JOIN_ICONS.bot,
    title: JOIN_COPY.botTitle,
    text: JOIN_COPY.botText
  });

  return steps;
}

export function communityNameOf(name: string | undefined): string {
  if (name === undefined) {
    return JOIN_COPY.fallbackName;
  }

  return name;
}

/** The line over the heading: a raid invite says there is a raid behind it. Nothing of the raid itself is shown. */
export function invitationCap(raidId: string | null): string {
  if (raidId === null) {
    return JOIN_COPY.youAreInvited;
  }

  return JOIN_COPY.youAreInvitedToRaid;
}

/**
 * Where joining ends: the raid of a raid invite when it is a raid of the community just joined, and otherwise
 * the community's own start. `raidHome` is the community the server says the raid is in, or null.
 */
export function joinLanding(
  slug: string,
  raidId: string | null,
  raidHome: string | null
): string {
  if (raidId === null || raidHome !== slug) {
    return communityPath(slug);
  }

  return communityPath(slug, raidOr(raidId, "/calendar"));
}

/**
 * A raid invite opened by a player who is already in the raid's community goes straight to the raid: null when
 * it does not. A link whose code no longer works still opens the raid for them, as the plain raid link would;
 * a working code for another community than the raid's does not.
 */
export function memberRaidPath(
  raidId: string | null,
  raidHome: string | null | undefined,
  invite: IInviteCheck | undefined
): string | null {
  if (raidId === null || raidHome === null || raidHome === undefined) {
    return null;
  }

  if (invite?.valid === true && invite.community?.slug !== raidHome) {
    return null;
  }

  return joinLanding(raidHome, raidId, raidHome);
}

/**
 * Where a raid link that does not invite leaves for: the community's own address, which shows a private community
 * as not found and a public one as its page.
 */
export function refusedPath(slug: string): string {
  return `/communities/${encodeURIComponent(slug)}`;
}
