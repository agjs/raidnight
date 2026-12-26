/*
 * One date-and-time field: a button or form field showing the value, which opens a calendar with a list of times
 * beside it. The picker is react-datepicker (a widely used open-source one). Its own stylesheet is not loaded: the
 * whole look is ours, in DateTimeFields.constants.ts, and the month heading with its arrows is drawn here.
 */
import { forwardRef } from "react";

import DatePicker, {
  type ReactDatePickerCustomHeaderProps
} from "react-datepicker";

import {
  DATE_TIME_CLASS,
  DATE_TIME_COPY,
  DATE_TIME_FORMAT,
  FIRST_DAY_OF_WEEK,
  TIME_INTERVAL_MINUTES
} from "@/components/ui/DateTimeFields/DateTimeFields.constants";
import { useDateTimeField } from "@/components/ui/DateTimeFields/DateTimeFields.hooks";
import type {
  IDateTimeFieldProps,
  ITriggerProps
} from "@/components/ui/DateTimeFields/DateTimeFields.types";
import {
  isFutureTime,
  monthTitle,
  triggerClass,
  triggerText,
  triggerTextClass
} from "@/components/ui/DateTimeFields/DateTimeFields.utils";
import { Icon } from "@/components/ui/Icon/index";

const Trigger = forwardRef<HTMLButtonElement, ITriggerProps>(
  ({ value, onClick, variant }, ref) => (
    <button
      ref={ref}
      type='button'
      onClick={onClick}
      aria-label={DATE_TIME_COPY.trigger}
      className={triggerClass(variant, value)}
    >
      {variant === "button" ? (
        <>
          <Icon name='calendar' size={15} />
          {triggerText(value)}
        </>
      ) : (
        <>
          <span className={triggerTextClass(value)}>{triggerText(value)}</span>
          <Icon name='calendar' tone='muted' />
        </>
      )}
    </button>
  )
);

Trigger.displayName = "DateTimeTrigger";

/** The calendar's heading: the month, and the arrows either side of it. */
function DateHeader({
  date,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled
}: ReactDatePickerCustomHeaderProps) {
  return (
    <div className={DATE_TIME_CLASS.head}>
      <b className={DATE_TIME_CLASS.month}>{monthTitle(date)}</b>
      <span className={DATE_TIME_CLASS.arrows}>
        <button
          type='button'
          className={DATE_TIME_CLASS.prev}
          disabled={prevMonthButtonDisabled}
          onClick={decreaseMonth}
          aria-label={DATE_TIME_COPY.previousMonth}
        >
          <Icon name='chevron' size={15} turn='back' />
        </button>
        <button
          type='button'
          className={DATE_TIME_CLASS.next}
          onClick={increaseMonth}
          aria-label={DATE_TIME_COPY.nextMonth}
        >
          <Icon name='chevron' size={15} />
        </button>
      </span>
    </div>
  );
}

function renderHeader(props: ReactDatePickerCustomHeaderProps) {
  return <DateHeader {...props} />;
}

/**
 * value and onChange are instants in milliseconds. `button` suits a toolbar, `field` a form.
 *  footer: shown under the calendar, for a change that needs a press to take effect (a note and its button). It gets
 *  a function that closes the panel. With a footer the panel stays open while picking; onClose says it was shut.
 */
export function DateTimeField(props: IDateTimeFieldProps) {
  const { variant = "field", onClose } = props;
  const view = useDateTimeField(props);

  /*
   * one box of its own: the picker adds its panel and a line for screen readers beside the button, and those must
   * not become items of the toolbar or form the field sits in
   */
  return (
    <span className={view.rootClass}>
      <DatePicker
        ref={view.picker}
        shouldCloseOnSelect={view.closeOnSelect}
        onCalendarClose={onClose}
        selected={view.selected}
        onChange={view.pickDate}
        showTimeSelect
        timeIntervals={TIME_INTERVAL_MINUTES}
        timeFormat={DATE_TIME_FORMAT.time}
        timeCaption={DATE_TIME_COPY.timeCaption}
        dateFormat={DATE_TIME_FORMAT.date}
        minDate={view.minDate}
        filterTime={isFutureTime}
        calendarStartDay={FIRST_DAY_OF_WEEK}
        showPopperArrow={false}
        popperClassName={DATE_TIME_CLASS.popper}
        calendarClassName={view.panelClass}
        dayClassName={view.dayClass}
        weekDayClassName={view.weekDayClass}
        timeClassName={view.timeClass}
        popperPlacement={view.placement}
        fixedHeight
        renderCustomHeader={renderHeader}
        customInput={<Trigger variant={variant} />}
      >
        {view.hasFooter ? (
          <div className={DATE_TIME_CLASS.foot}>{view.footerContent}</div>
        ) : null}
      </DatePicker>
    </span>
  );
}

export default DateTimeField;
