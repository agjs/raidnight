import { requireKey } from "../../../lib/collections/require";
import { localSlotToUtc } from "../../../lib/time/time";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { DAY_INDEX, NOW_REF, TZ } from "./dev-seed.constants";

// A day and the hours from one to another, both inclusive (19 to 22 is 19:00 through 22:00 slots).
type IUsualHours = [day: string, fromHour: number, toHour: number];

const hours = (day: string, fromHour: number, toHour: number): IUsualHours => [
  day,
  fromHour,
  toHour,
];

/** Quill's usual times, as the prototype paints them; the others follow a simple pattern. */
export function usualHoursOf(name: string, index: number): IUsualHours[] {
  if (name === "Quill") {
    return [hours("Tue", 19, 22), hours("Wed", 20, 22), hours("Sun", 18, 22)];
  }

  return [
    ...(index % 2 === 0 ? [hours("Sun", 19, 22)] : []),
    ...(index % 3 !== 0 ? [hours("Tue", 20, 22)] : []),
    ...(index % 4 !== 1 ? [hours("Wed", 20, 22)] : []),
  ];
}

function hourRange(fromHour: number, toHour: number): number[] {
  return Array.from(
    { length: toHour - fromHour + 1 },
    (_, offset) => fromHour + offset
  );
}

/** The usual slots in UTC, one per weekday and hour, so a slot is never written twice. */
export function usualSlotsFor(
  name: string,
  index: number,
  userId: string
): { weekday: number; hour: number; userId: string }[] {
  const slots = new Map<
    string,
    { weekday: number; hour: number; userId: string }
  >();

  for (const [day, fromHour, toHour] of usualHoursOf(name, index)) {
    const weekday = requireKey(DAY_INDEX, day, `weekday ${day}`);

    for (const hour of hourRange(fromHour, toHour)) {
      const utc = localSlotToUtc(TZ, weekday, hour, NOW_REF);

      slots.set(`${utc.weekday}-${utc.hour}`, { ...utc, userId });
    }
  }

  return [...slots.values()];
}

export async function writeUsualTimes(
  tx: ITransaction,
  name: string,
  index: number,
  userId: string
): Promise<void> {
  const slots = usualSlotsFor(name, index, userId);

  if (slots.length > 0) {
    await tx.insert(schema.usualSlots).values(slots);
  }
}
