import type { RefObject } from "react";

import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

export interface IAvailabilityEditorProps {
  usual: IUsualSlot[];
}

/** One evening, from a night minute until a later one (see lib/time/nights). */
export interface INightRange {
  from: number;
  until: number;
}

export interface IHourPickProps {
  label: string;
  value: number;
  options: number[];
  end: boolean;
  onPick: (night: number) => void;
}

export interface IHourOptionView {
  key: string;
  text: string;
  selected: boolean;
  nextDay: boolean;
  centre: ((el: HTMLElement | null) => void) | undefined;
  choose: () => void;
}

export interface IHourPickView {
  open: boolean;
  box: RefObject<HTMLSpanElement | null>;
  buttonLabel: string;
  valueText: string;
  options: IHourOptionView[];
  toggle: () => void;
}

export interface ITimesView {
  from: IHourPickProps;
  until: IHourPickProps;
  hoursText: string;
}

export interface IDayRowView {
  day: Weekday;
  dayName: string;
  on: boolean;
  rowClass: string;
  switchLabel: string;
  toggle: () => void;
  times: ITimesView | null;
}

export interface IAvailabilityView {
  rows: IDayRowView[];
  summary: string;
}
