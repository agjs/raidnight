import type { IRaidAttendanceProps } from "@/features/raid/components/RaidAttendance/RaidAttendance.types";

/** The raid switch is fixed to this raid: the page's own arrows change raids. */
export function useRaidAttendance({ raid, raidId }: IRaidAttendanceProps) {
  return { raids: [raid], value: raidId, onChange: () => undefined };
}
