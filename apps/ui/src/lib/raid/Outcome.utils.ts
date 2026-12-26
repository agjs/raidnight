import { OUTCOME } from "@/lib/raid/Outcome.constants";

/** What happened at a past raid: "Attended, sat out 2 of 9 bosses". */
export function outcomeText(result: string, sitOuts = 0, bosses = 0): string {
  const base = OUTCOME[result] ?? result;

  return result === "attended" && sitOuts > 0
    ? `${base}, sat out ${String(sitOuts)} of ${String(bosses)} bosses`
    : base;
}

/** The short label on a past day in the calendar. */
export function shortOutcome(result: string, sitOuts = 0): string {
  if (result === "attended" && sitOuts > 0) {
    return `Sat out ${String(sitOuts)}`;
  }

  return OUTCOME[result] ?? result;
}
