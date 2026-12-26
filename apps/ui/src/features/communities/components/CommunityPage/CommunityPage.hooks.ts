import { useState } from "react";
import { useParams } from "react-router-dom";

import { communityPath } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";
import { longDate } from "@/lib/time/dates";

import { useCommunity } from "@/features/communities/Communities.queries";
import type {
  ICommunityPageView,
  IRecentRaidRow
} from "@/features/communities/components/CommunityPage/CommunityPage.types";
import {
  dayOf,
  formatSince,
  optionalText
} from "@/features/communities/components/CommunityPage/CommunityPage.utils";

/** One community's page. Null while loading. */
export function useCommunityPage(): ICommunityPageView | null {
  const { slug = "" } = useParams();
  const { data: community, isError } = useCommunity(slug);
  const { data: session } = useSession();
  const [asking, setAsking] = useState(false);

  if (isError) {
    return { kind: "missing" };
  }

  if (community === undefined) {
    return null;
  }

  const isSignedIn = session?.signedIn === true;
  const insideThisCommunity = isSignedIn && session.community?.slug === slug;
  const isAdmin = insideThisCommunity && session.role === "admin";
  const isMember = community.you === "member";
  const recentRaids: IRecentRaidRow[] = community.recentRaids.map((raid) => ({
    key: raid.startsAt + raid.name,
    date: longDate(dayOf(raid.startsAt)),
    name: raid.name,
    players: raid.players
  }));

  return {
    kind: "found",
    name: community.name,
    slug: community.slug,
    sinceText: formatSince(community.since),
    discordUrl: optionalText(community.discordUrl),
    settingsPath: `${communityPath(community.slug)}/settings`,
    isAdmin,
    openPath: communityPath(community.slug),
    isMember,
    canAsk: community.you === "none",
    hasAsked: community.you === "asked",
    onOpenAsk: () => {
      setAsking(true);
    },
    aboutText: optionalText(community.about),
    inside: insideThisCommunity,
    recentRaids,
    gameInvite: isMember ? optionalText(community.gameInvite) : null,
    stats: {
      members: community.members,
      raidsPerWeek: community.raidsPerWeek,
      raidsLastSixWeeks: community.raidsLastSixWeeks
    },
    asking,
    onCloseAsk: () => {
      setAsking(false);
    }
  };
}
