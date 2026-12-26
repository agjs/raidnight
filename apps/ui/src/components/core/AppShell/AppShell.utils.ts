import { cn } from "@/lib/classnames/cn";
import { communityPath } from "@/lib/community/community";
import { classColour } from "@/lib/game/classes";
import { ROLE_NAME, roleOfSpec } from "@/lib/game/specs";
import type { ISession } from "@/lib/session/Session.types";

import {
  SHELL_CLASS,
  SHELL_PATHS
} from "@/components/core/AppShell/AppShell.constants";
import type {
  ICharacterLike,
  IHomeCommunity,
  IMeLinkProps
} from "@/components/core/AppShell/AppShell.types";

/** The top bar's links: active ones are highlighted. */
export function tabClassName({ isActive }: { isActive: boolean }): string {
  return cn(SHELL_CLASS.tab, isActive && SHELL_CLASS.tabOn);
}

/** The player's own link in the top bar, highlighted on their own page. */
export function meClassName({ isActive }: { isActive: boolean }): string {
  return cn(SHELL_CLASS.tab, SHELL_CLASS.meTab, isActive && SHELL_CLASS.tabOn);
}

export function isFilled(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}

/** A leader's own tools are shown only to leaders and admins. */
export function leadToolsHome(
  home: IHomeCommunity | null
): IHomeCommunity | null {
  if (home === null) {
    return null;
  }

  if (home.leads || home.admin) {
    return home;
  }

  return null;
}

/** A link to a page of the community, for a player who is not on the community's own pages yet. */
export function tabHref(home: IHomeCommunity | null, to: string): string {
  if (home === null) {
    return "";
  }

  return communityPath(home.slug, to);
}

/** The logo goes to the community the player is in, or to the list of communities when there is none. */
export function outerLogoHref(home: IHomeCommunity | null): string {
  if (home === null) {
    return SHELL_PATHS.communities;
  }

  return communityPath(home.slug);
}

/** The player's own name in the top bar, with their class and role; absent until a character has a name. */
export function meLinkOf(
  home: IHomeCommunity | null,
  inside: boolean,
  character: ICharacterLike | undefined
): IMeLinkProps | null {
  if (home === null || character === undefined) {
    return null;
  }

  if (!isFilled(character.firstName)) {
    return null;
  }

  return {
    inside,
    href: communityPath(home.slug, SHELL_PATHS.yourPage),
    firstName: character.firstName,
    cls: character.cls,
    roleText: ROLE_NAME[roleOfSpec(character.spec)],
    colour: classColour(character.cls)
  };
}

/** The verify line shows for a character Blizzard has not confirmed yet, once it has a name. */
export function needsVerifyLine(
  home: IHomeCommunity | null,
  firstName: string | null | undefined,
  verified: boolean | undefined
): boolean {
  if (home === null) {
    return false;
  }

  return isFilled(firstName) && verified === false;
}

/** Battle.net sign-in comes back to the page the player was on. */
export function battleNetLoginPath(pathname: string): string {
  return `/api/auth/battlenet/login?back=${encodeURIComponent(pathname)}`;
}

/** The community the page is in, as the home the top bar shows; null when the player is in none. */
export function homeOfSession(
  session: Pick<ISession, "community" | "isLeader" | "role">
): IHomeCommunity | null {
  if (!session.community) {
    return null;
  }

  return {
    ...session.community,
    leads: session.isLeader,
    admin: session.role === "admin"
  };
}
