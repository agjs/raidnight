import { signInBackTo } from "@/lib/auth/Auth.urls";
import { communityPath } from "@/lib/community/community";
import { applyPath } from "@/lib/raid/entry";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";
import type { ICommunityAction } from "@/features/communities/components/CommunityPage/CommunityPage.types";

/** Blank text counts as nothing written, so no empty line or link is shown. */
export function optionalText(value: string | null | undefined): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return value;
}

/** "March 2026": the month and year a community started raiding. */
export function formatSince(since: string): string {
  return new Date(since).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric"
  });
}

/** The line under the name. A community too new to have raids says nothing about how many. */
export function factsLineOf(
  community: Pick<ICommunityPageBody, "members" | "raidsPerWeek" | "since">
): string {
  const { members, raidsPerWeek, since } = community;
  const people = `${String(members)} ${members === 1 ? "member" : "members"}`;
  const raids = `${String(raidsPerWeek)} ${raidsPerWeek === 1 ? "raid" : "raids"} a week`;

  return [
    people,
    ...(raidsPerWeek > 0 ? [raids] : []),
    `here since ${formatSince(since)}`
  ].join(" · ");
}

/** The one large button of the page, by what the reader is to the community. */
export function actionOf(
  community: Pick<ICommunityPageBody, "slug" | "you">,
  isSignedIn: boolean,
  onApply: () => void
): ICommunityAction {
  if (community.you === "member") {
    return { kind: "open", href: communityPath(community.slug) };
  }

  if (community.you === "asked") {
    return { kind: "asked" };
  }

  return isSignedIn
    ? { kind: "apply", onApply }
    : { kind: "signIn", to: signInBackTo(applyPath(community.slug)) };
}

/**
 * Whether the page opens with the application open: the link asks for it, or the player is back from the
 * Battle.net sign-in they started inside it.
 */
export function opensApplying(params: URLSearchParams): boolean {
  return params.get("apply") === "1" || params.has("battlenet");
}
