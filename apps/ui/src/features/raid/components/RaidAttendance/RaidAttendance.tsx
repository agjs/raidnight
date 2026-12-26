import { Attendance } from "@/components/core/Attendance/index";
import { RaidSwitchProvider } from "@/components/core/RaidSwitch/index";

import { useRaidAttendance } from "@/features/raid/components/RaidAttendance/RaidAttendance.hooks";
import type { IRaidAttendanceProps } from "@/features/raid/components/RaidAttendance/RaidAttendance.types";

export function RaidAttendance(props: IRaidAttendanceProps) {
  const pick = useRaidAttendance(props);

  return (
    <RaidSwitchProvider value={pick}>
      <div className='mb-9'>
        <Attendance raidId={props.raidId} />
      </div>
    </RaidSwitchProvider>
  );
}

export default RaidAttendance;
