import { namesOrMore } from "@/lib/format/Text.utils";
import { plural } from "@/lib/format/format";

import type { IAddonReportView } from "@/features/raid/Raid.types";
import {
  COPY,
  MARK
} from "@/features/raid/components/AddonPreview/AddonPreview.constants";

type AttendanceRow = IAddonReportView["attendance"][number];

export function summaryText(summary: IAddonReportView["summary"]): string {
  const wipes = plural(summary.wipes, COPY.wipe, COPY.wipes);
  const items = plural(summary.items, COPY.item, COPY.items);
  const came = String(summary.attended + summary.late);
  const late =
    summary.late > 0 ? ` (${String(summary.late)} ${COPY.late})` : "";

  return `, ${wipes}, ${items} ${COPY.handedOut} ${came} ${COPY.came}${late}, ${String(summary.noShow)} ${COPY.didNot}`;
}

export function markText({ result, was }: AttendanceRow): string {
  if (was === null) {
    return MARK[result];
  }

  return `${MARK[result]} (${COPY.was} ${MARK[was].toLowerCase()})`;
}

/** A line that names what the report left out (three by name, then how many more), or nothing when there is nothing to name. */
export function leftOutText(intro: string, names: string[]): string | null {
  return names.length === 0 ? null : `${intro} ${namesOrMore(names)}.`;
}
