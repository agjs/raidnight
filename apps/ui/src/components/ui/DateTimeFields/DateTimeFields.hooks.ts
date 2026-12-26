import { type ReactNode, type RefObject, useRef } from "react";

import type DatePicker from "react-datepicker";

import { now } from "@/lib/time/now";

import {
  DATE_TIME_CLASS,
  PICKER_CLASS
} from "@/components/ui/DateTimeFields/DateTimeFields.constants";
import type { IDateTimeFieldProps } from "@/components/ui/DateTimeFields/DateTimeFields.types";
import {
  instantOf,
  panelPlacement
} from "@/components/ui/DateTimeFields/DateTimeFields.utils";

export interface IDateTimeFieldView {
  picker: RefObject<DatePicker | null>;
  selected: Date | null;
  minDate: Date;
  placement: "bottom-end" | "bottom-start";
  closeOnSelect: boolean;
  hasFooter: boolean;
  footerContent: ReactNode;
  rootClass: string;
  panelClass: string;
  dayClass: () => string;
  timeClass: () => string;
  weekDayClass: () => string;
  pickDate: (date: Date | null) => void;
}

/**
 * The picker's state: what is selected, where its panel goes, and the footer. A footer keeps the panel open while a
 * day or time is picked; its button closes the panel through the picker.
 */
export function useDateTimeField({
  value,
  onChange,
  variant = "field",
  align = "start",
  footer
}: IDateTimeFieldProps): IDateTimeFieldView {
  const picker = useRef<DatePicker>(null);

  const closePicker = () => {
    picker.current?.setOpen(false);
  };

  return {
    picker,
    selected: value === null ? null : new Date(value),
    minDate: now(),
    placement: panelPlacement(align),
    closeOnSelect: footer === undefined,
    hasFooter: footer !== undefined,
    footerContent: footer === undefined ? null : footer(closePicker),
    rootClass: DATE_TIME_CLASS.root[variant],
    panelClass: PICKER_CLASS.panel[variant],
    dayClass: () => PICKER_CLASS.day[variant],
    timeClass: () => PICKER_CLASS.time,
    weekDayClass: () => PICKER_CLASS.weekDay,
    pickDate: (date) => {
      onChange(instantOf(date));
    }
  };
}
