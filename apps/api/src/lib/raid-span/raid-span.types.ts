/** The part of a scheduled raid its span is worked out from. */
export interface IRaidSpan {
  startsAt: Date;
  lengthHours: number;
  status: string;
}
