import { plural } from "@/lib/format/format";

import type { IAddonReportView } from "@/features/raid/Raid.types";
import { HOW } from "@/features/raid/components/AddonDialog/AddonDialog.constants";
import { COPY } from "@/features/raid/components/AddonPreview/AddonPreview.constants";
import type { IAddonPreviewModel } from "@/features/raid/components/AddonPreview/AddonPreview.types";
import {
  leftOutText,
  markText,
  summaryText
} from "@/features/raid/components/AddonPreview/AddonPreview.utils";

export function useAddonPreview(view: IAddonReportView): IAddonPreviewModel {
  const { summary, attendance, loot } = view;
  const changes = attendance.filter((row) => row.changes);

  return {
    killsText: plural(summary.kills, COPY.kill, COPY.kills),
    summaryText: summaryText(summary),
    changes: changes.map((row) => ({
      key: row.name,
      name: row.name,
      detail: markText(row),
      className:
        row.result === "no-show"
          ? "text-right text-bad"
          : "text-right text-fg-soft"
    })),
    isUnchanged: attendance.length > 0 && changes.length === 0,
    isUnpulled: attendance.length === 0,
    loot: loot.map((award, position) => ({
      key: `${String(position)}-${award.itemName}`,
      name: award.itemName,
      detail: `${award.playerName} · ${HOW[award.how].toLowerCase()}`
    })),
    strangersText: leftOutText(COPY.strangers, view.strangers),
    unknownBossesText: leftOutText(COPY.unknownBosses, summary.bossesUnknown)
  };
}
