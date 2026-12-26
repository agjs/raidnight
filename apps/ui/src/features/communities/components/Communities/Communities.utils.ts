import { communityPath } from "@/lib/community/community";
import { shortDate } from "@/lib/time/dates";

import type {
  ICommunityCard,
  IMyCommunityCard
} from "@/features/communities/Communities.types";
import {
  COMMUNITIES_COPY,
  ROLE_WORD,
  STATE_LINE
} from "@/features/communities/components/Communities/Communities.constants";
import type {
  ICommunitiesEmptyView,
  ICommunitiesListView
} from "@/features/communities/components/Communities/Communities.types";
import type { ICommunityRowData } from "@/features/communities/components/CommunityTable/CommunityTable.types";

/** "Ben, Tue 3 Mar, 19:30", with "(proposed)" in place of the time while the raid is not yet confirmed. */
export function nextRaidText(community: IMyCommunityCard): string {
  if (community.nextRaid === null) {
    return COMMUNITIES_COPY.noRaidPlanned;
  }

  const at = new Date(community.nextRaid.startsAt);
  const day = at.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  const time = at.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });
  const when = community.nextRaid.confirmed
    ? `${COMMUNITIES_COPY.sepComma}${time}`
    : COMMUNITIES_COPY.proposed;

  return `${community.nextRaid.name}, ${day}${when}`;
}

function ownRow(own: IMyCommunityCard): ICommunityRowData {
  const ownHref = communityPath(own.slug);
  const hasNext = own.nextRaid !== null;

  return {
    slug: own.slug,
    name: own.name,
    crest: own.crest,
    isOwn: true,
    ownHref,
    routerTo: ownHref,
    aboutLine: STATE_LINE[own.publicState],
    about: own.about,
    aboutMuted: false,
    yoursKind: "role",
    yoursText: ROLE_WORD[own.role],
    members: own.members,
    raidsPerWeek: own.raidsPerWeek,
    timeText: hasNext ? nextRaidText(own) : COMMUNITIES_COPY.noneScheduled,
    timeMuted: !hasNext
  };
}

function listedRow(card: ICommunityCard): ICommunityRowData {
  const last = card.recentRaids[0];
  const lastDay =
    last === undefined ? null : shortDate(last.startsAt.slice(0, 10));

  return {
    slug: card.slug,
    name: card.name,
    crest: card.crest,
    isOwn: false,
    ownHref: communityPath(card.slug),
    routerTo: `/communities/${encodeURIComponent(card.slug)}`,
    aboutLine: card.about ?? COMMUNITIES_COPY.notWritten,
    about: card.about,
    aboutMuted: true,
    yoursKind: card.you === "asked" ? "asked" : "none",
    yoursText: "",
    members: card.members,
    raidsPerWeek: card.raidsPerWeek,
    timeText: lastDay ?? COMMUNITIES_COPY.noneYet,
    timeMuted: lastDay === null
  };
}

/** Your own communities first, then the ones you can ask to join. */
export function buildRows(
  mine: IMyCommunityCard[],
  listed: ICommunityCard[]
): ICommunityRowData[] {
  const mineSlugs = new Set(mine.map((c) => c.slug));
  const others = listed.filter(
    (c) => c.you !== "member" && !mineSlugs.has(c.slug)
  );

  return [...mine.map(ownRow), ...others.map(listedRow)];
}

/** The search matches a community's name or what it has written about itself. */
export function filterRows(
  rows: ICommunityRowData[],
  query: string
): ICommunityRowData[] {
  const needle = query.trim().toLowerCase();

  if (needle === "") {
    return rows;
  }

  return rows.filter(
    (row) =>
      row.name.toLowerCase().includes(needle) ||
      (row.about ?? "").toLowerCase().includes(needle)
  );
}

export function listViewOf(
  rows: ICommunityRowData[],
  shownRows: ICommunityRowData[]
): ICommunitiesListView | ICommunitiesEmptyView {
  if (rows.length === 0) {
    return { kind: "none" };
  }

  return { kind: "list", rows, shownRows };
}
