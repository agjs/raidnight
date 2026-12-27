import {
  COPY,
  MOVED_SECTIONS,
  SECTION_HEADINGS
} from "@/features/lead/components/LeadPage/LeadPage.constants";
import type { LeadSectionId } from "@/features/lead/components/LeadPage/LeadPage.types";

export function resolveSection(section: string | undefined): LeadSectionId {
  if (section === "crafting" || section === "rules") {
    return section;
  }

  return "players";
}

/** Where an old or moved link goes instead of this page, or null when the page stays. */
export function redirectTarget(
  section: string | undefined,
  raid: string | null
): string | null {
  if (section !== undefined && MOVED_SECTIONS.includes(section)) {
    const hasRaid = raid !== null && raid.length > 0;

    return hasRaid ? `/organize?raid=${encodeURIComponent(raid)}` : "/organize";
  }

  if (section === "settings") {
    return "/settings";
  }

  return null;
}

export function describeSectionLine(
  section: LeadSectionId,
  playerCount: number | undefined
): string {
  if (section !== "players") {
    return SECTION_HEADINGS[section].line;
  }

  if (playerCount === undefined) {
    return COPY.playersLoading;
  }

  if (playerCount === 1) {
    return COPY.onePlayer;
  }

  return `${COPY.playersPrefix} ${String(playerCount)} ${COPY.playersSuffix}`;
}
