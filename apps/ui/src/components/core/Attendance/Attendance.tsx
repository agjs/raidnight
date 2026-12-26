// Attendance: mark each player who showed up, was late, cancelled in time, or did not turn up.
import {
  ATTENDANCE_CLASS,
  COPY
} from "@/components/core/Attendance/Attendance.constants";
import { useAttendance } from "@/components/core/Attendance/Attendance.hooks";
import type {
  IAttendanceCounts,
  IAttendanceMarkOption,
  IAttendanceProps,
  IAttendanceRowView,
  IAttendanceViewProps
} from "@/components/core/Attendance/Attendance.types";
import { RaidSwitch } from "@/components/core/RaidSwitch/index";
import { Button } from "@/components/ui/Button/index";
import { Frame } from "@/components/ui/Frame/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

function MarkOptionList({ options }: { options: IAttendanceMarkOption[] }) {
  return options.map((option) => (
    <SegButton
      key={option.id}
      on={option.isOn}
      size='small'
      aria-pressed={option.isOn}
      onClick={option.onSelect}
    >
      {option.label}
    </SegButton>
  ));
}

function AttendanceRowItem({ row }: { row: IAttendanceRowView }) {
  return (
    <div className={ATTENDANCE_CLASS.row}>
      <Frame name={row.name} cls={row.cls} role={row.role} />
      <small className={ATTENDANCE_CLASS.source}>{row.source}</small>
      <Seg>
        <MarkOptionList options={row.options} />
      </Seg>
    </div>
  );
}

function AttendanceRowList({ rows }: { rows: IAttendanceRowView[] }) {
  return rows.map((row) => <AttendanceRowItem key={row.playerId} row={row} />);
}

function AttendanceCounts({ counts }: { counts: IAttendanceCounts }) {
  return (
    <div className={ATTENDANCE_CLASS.counts}>
      <div>
        <div className={ATTENDANCE_CLASS.countLabel}>{COPY.attended}</div>
        <div className={ATTENDANCE_CLASS.count}>{counts.attended}</div>
      </div>
      <div>
        <div className={ATTENDANCE_CLASS.countLabel}>{COPY.noShow}</div>
        <div className={ATTENDANCE_CLASS.count}>{counts.noShow}</div>
      </div>
      <div>
        <div className={ATTENDANCE_CLASS.countLabel}>{COPY.stillToMark}</div>
        <div className={ATTENDANCE_CLASS.count}>{counts.toMark}</div>
      </div>
    </div>
  );
}

export function AttendanceView({ view }: IAttendanceViewProps) {
  if (view === null) {
    return null;
  }

  return (
    <>
      <Toolbar>
        <h2 className={ATTENDANCE_CLASS.heading}>
          {COPY.headingPrefix} <RaidSwitch />
          {COPY.headingSuffix}
        </h2>
        <ToolbarTools>
          <Button size='small' onClick={view.onSave}>
            <Icon name='tick' />
            {COPY.save}
          </Button>
        </ToolbarTools>
      </Toolbar>
      <p className={ATTENDANCE_CLASS.dateLine}>{view.dateLine}</p>
      <AttendanceCounts counts={view.counts} />
      <p className={ATTENDANCE_CLASS.explainer}>{COPY.explainer}</p>
      <div className={ATTENDANCE_CLASS.rows}>
        <AttendanceRowList rows={view.rows} />
      </div>
    </>
  );
}

export function Attendance(props: IAttendanceProps) {
  const view = useAttendance(props);

  return <AttendanceView view={view} />;
}

export default Attendance;
