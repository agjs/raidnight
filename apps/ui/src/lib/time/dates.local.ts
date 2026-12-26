/** A date (YYYY-MM-DD) and a time (HH:MM) in the reader's own zone. */
export function localDate(instant: number | Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(instant);
}

export function localTime(instant: number | Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(instant);
}

export function localDayLabel(instant: number | Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(instant);
}
