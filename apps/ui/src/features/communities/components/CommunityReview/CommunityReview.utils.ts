import { COMMUNITY_REVIEW_COPY } from "@/features/communities/components/CommunityReview/CommunityReview.constants";

export function reviewAnswerToast(name: string, approve: boolean): string {
  if (approve) {
    return `${name} is public.`;
  }

  return `${name} stays private.`;
}

/** "Started by Ann · 4 members" */
export function startedLine(startedBy: string, members: number): string {
  const noun =
    members === 1
      ? COMMUNITY_REVIEW_COPY.member
      : COMMUNITY_REVIEW_COPY.members;

  return `${COMMUNITY_REVIEW_COPY.startedBy} ${startedBy} · ${String(members)} ${noun}`;
}

/** The link shows the address without its scheme; a community with no link shows none. */
export function discordLabel(url: string | null | undefined): string | null {
  if (url === undefined || url === null || url === "") {
    return null;
  }

  return url.replace(COMMUNITY_REVIEW_COPY.httpPrefix, "");
}
