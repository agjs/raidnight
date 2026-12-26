/*
 * When you can usually raid, said the way a shop says its opening hours: each evening is either off, or runs from
 * one time until another. The until time may be after midnight. Every change saves.
 */
import { cn } from "@/lib/classnames/cn";

import {
  AVAILABILITY_CLASS,
  AVAILABILITY_COPY
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";
import {
  useAvailabilityEditor,
  useHourPick
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.hooks";
import type {
  IAvailabilityEditorProps,
  IAvailabilityView,
  IDayRowView,
  IHourOptionView,
  IHourPickProps
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.types";
import { Icon } from "@/components/ui/Icon/index";
import {
  SelectMenu,
  SelectOption,
  SelectTrigger
} from "@/components/ui/Select/index";
import { Switch } from "@/components/ui/Switch/index";

export { RESET_DAY } from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";

export function AvailabilityEditor(props: IAvailabilityEditorProps) {
  const view = useAvailabilityEditor(props);

  return <AvailabilityEditorView view={view} />;
}

/** The week as it is drawn: one row per evening, then the summary. */
export function AvailabilityEditorView({ view }: { view: IAvailabilityView }) {
  return (
    <div className={AVAILABILITY_CLASS.editor}>
      {renderDayRows(view.rows)}
      <p className={AVAILABILITY_CLASS.summary}>
        <Icon name='times' />
        {view.summary}
      </p>
    </div>
  );
}

function renderDayRows(rows: IDayRowView[]) {
  return rows.map((row) => <DayRow key={row.day} row={row} />);
}

function renderHourOptions(options: IHourOptionView[]) {
  return options.map((option) => (
    <SelectOption
      key={option.key}
      on={option.selected}
      ref={option.centre}
      onClick={option.choose}
    >
      {option.text}
      {option.nextDay ? <em>{AVAILABILITY_COPY.nextDay}</em> : null}
    </SelectOption>
  ));
}

function DayRow({ row }: { row: IDayRowView }) {
  return (
    <div className={row.rowClass}>
      <Switch
        on={row.on}
        role='switch'
        aria-checked={row.on}
        aria-label={row.switchLabel}
        onClick={row.toggle}
      >
        <i />
      </Switch>
      <b
        className={cn(
          AVAILABILITY_CLASS.day,
          row.on && AVAILABILITY_CLASS.dayOn
        )}
      >
        {row.dayName}
      </b>
      {row.times !== null ? (
        <span className={AVAILABILITY_CLASS.times}>
          <HourPick {...row.times.from} />
          <span className={AVAILABILITY_CLASS.to}>{AVAILABILITY_COPY.to}</span>
          <HourPick {...row.times.until} />
          <small>{row.times.hoursText}</small>
        </span>
      ) : (
        <span className={AVAILABILITY_CLASS.off}>
          {AVAILABILITY_COPY.notFreeLabel}
        </span>
      )}
    </div>
  );
}

function HourPick(props: IHourPickProps) {
  const view = useHourPick(props);

  return (
    <span className={AVAILABILITY_CLASS.pick} ref={view.box}>
      <SelectTrigger
        open={view.open}
        aria-label={view.buttonLabel}
        onClick={view.toggle}
      >
        {view.valueText}
      </SelectTrigger>
      {view.open ? (
        <SelectMenu end={props.end} aria-label={props.label}>
          {renderHourOptions(view.options)}
        </SelectMenu>
      ) : null}
    </span>
  );
}

export default AvailabilityEditor;
