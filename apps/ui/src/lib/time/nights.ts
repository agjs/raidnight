/**
 * A raid night does not stop at midnight. Usual times are stored as plain weekday and minute of the day, a quarter
 * of an hour each, but shown by the evening they belong to: the small hours of Saturday morning are the end of
 * Friday night. A "night minute" counts on past midnight, so Friday 1500 is Saturday 01:00. Nights turn over at 06:00.
 */
export * from "@/lib/time/nights.constants";
export * from "@/lib/time/nights.hours";
export * from "@/lib/time/nights.evening";
