import type { IRaidInfo } from "@/lib/raid/Raid.types";
import { raidStartMs } from "@/lib/time/dates";

export function hasRaidStarted(
  raid: IRaidInfo,
  played: boolean,
  nowMs: number
): boolean {
  if (played) {
    return true;
  }

  return (
    raid.status === "confirmed" && raidStartMs(raid.date, raid.start) <= nowMs
  );
}
