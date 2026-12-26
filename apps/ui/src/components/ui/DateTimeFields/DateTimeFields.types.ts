import type { ReactNode } from "react";

export type DateTimeVariant = "button" | "field";

export interface ITriggerProps {
  value?: string;
  onClick?: () => void;
  variant: DateTimeVariant;
}

export interface IDateTimeFieldProps {
  /** Instants in milliseconds, or null when nothing is picked. */
  value: number | null;
  onChange: (ms: number | null) => void;
  variant?: DateTimeVariant;
  align?: "start" | "end";
  /** Shown under the calendar, for a change that needs a press to take effect. It gets a function that closes the panel. */
  footer?: (close: () => void) => ReactNode;
  onClose?: () => void;
}
