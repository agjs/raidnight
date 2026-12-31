import { COPY } from "@/components/core/GearBarDialog/GearBarDialog.constants";

/** What the leader is told once the bar is saved: where it stands, and how many signed-up players are under it. */
export function savedToast(barName: string | null, below: number): string {
  if (barName === null) {
    return COPY.savedNone;
  }

  const lead = `${COPY.savedLead}${barName}.`;

  if (below === 0) {
    return lead;
  }

  return `${lead} ${String(below)}${below === 1 ? COPY.belowOne : COPY.belowMany}`;
}
