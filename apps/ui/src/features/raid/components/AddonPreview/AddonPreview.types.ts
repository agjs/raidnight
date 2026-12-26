import type { IAddonReportView } from "@/features/raid/Raid.types";

export interface IAddonPreviewProps {
  view: IAddonReportView;
}

export interface IAddonPreviewRow {
  key: string;
  name: string;
  detail: string;
  className?: string | undefined;
}

export interface IAddonPreviewModel {
  killsText: string;
  summaryText: string;
  changes: IAddonPreviewRow[];
  isUnchanged: boolean;
  isUnpulled: boolean;
  loot: IAddonPreviewRow[];
  strangersText: string | null;
  unknownBossesText: string | null;
}
