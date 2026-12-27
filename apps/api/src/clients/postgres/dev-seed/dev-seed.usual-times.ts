import { requireKey } from "../../../lib/collections/require";
import { QUARTER_MINUTES } from "../../../lib/time/time.constants";
import { localSlotToUtc, slotKey } from "../../../lib/time/time";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { DAY_INDEX, TZ } from "./dev-seed.constants";

/*
 * A day and the time free from one clock time until another, as hours: 19 to 23 is 19:00 until 23:00,
 * and 20.5 to 23.25 is 20:30 until 23:15.
 */
type IUsualHours = [day: string, from: number, until: number];

const hours = (day: string, from: number, until: number): IUsualHours => [
  day,
  from,
  until,
];

/** Quill's usual times, as the prototype paints them; the others follow a simple pattern. */
function usualHoursOf(name: string, index: number): IUsualHours[] {
  if (name === "Quill") {
    return [hours("Tue", 19, 23), hours("Wed", 20, 23), hours("Sun", 18, 23)];
  }

  // every fifth player keeps times off the hour, as real players do: from half an hour before, until half an hour after
  const more = index % 5 === 4 ? 0.5 : 0;

  return [
    ...(index % 2 === 0 ? [hours("Sun", 19, 23)] : []),
    ...(index % 3 !== 0 ? [hours("Tue", 20 - more, 23 + more)] : []),
    ...(index % 4 !== 1 ? [hours("Wed", 20, 23 + more / 2)] : []),
  ];
}

/** The minute of the day each quarter of an hour starts at, from one clock time until another. */
function quarterStarts(from: number, until: number): number[] {
  return Array.from(
    { length: (until - from) * 4 },
    (_, offset) => from * 60 + offset * QUARTER_MINUTES
  );
}

interface ISamplePlayer {
  name: string;
  index: number;
  userId: string;
}

/**
 * The usual quarters in UTC, one per weekday and quarter, so a quarter is never written twice. `week` is an
 * instant in the week the times are for: the zone's offset is taken as it is then.
 */
function usualQuartersFor(
  { name, index, userId }: ISamplePlayer,
  week: number
): { weekday: number; quarter: number; userId: string }[] {
  const slots = new Map<
    string,
    { weekday: number; quarter: number; userId: string }
  >();

  for (const [day, from, until] of usualHoursOf(name, index)) {
    const weekday = requireKey(DAY_INDEX, day, `weekday ${day}`);

    for (const minute of quarterStarts(from, until)) {
      const utc = localSlotToUtc(TZ, weekday, minute, week);

      slots.set(slotKey(utc.weekday, utc.quarter), { ...utc, userId });
    }
  }

  return [...slots.values()];
}

export async function writeUsualTimes(
  tx: ITransaction,
  player: ISamplePlayer,
  week: number
): Promise<void> {
  const slots = usualQuartersFor(player, week);

  if (slots.length > 0) {
    await tx.insert(schema.usualQuarters).values(slots);
  }
}
