import { MOVED_SECTIONS } from "@/features/lead/components/LeadPage/LeadPage.constants";
import type { LeadSectionId } from "@/features/lead/components/LeadPage/LeadPage.types";
import { runRaidPath } from "@/features/lead/components/Organize/Organize.utils";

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
    return runRaidPath(raid);
  }

  if (section === "settings") {
    return "/settings";
  }

  return null;
}
