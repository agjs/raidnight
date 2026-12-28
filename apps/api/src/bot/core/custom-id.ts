/*
 * Button ids. Discord returns custom_id as sent, so it is a plain string: "code:arg:arg".
 * Parsing only splits it; every handler checks its arguments and resolves the player itself.
 */
export const MAX_CUSTOM_ID = 100;

// A bot-side mistake: a button id we built is longer than Discord allows. Not a request error, so not an ApiError.
export class CustomIdTooLongError extends Error {}

export function cid(code: string, ...args: (string | number)[]): string {
  const id = [code, ...args.map(String)].join(":");

  if (id.length > MAX_CUSTOM_ID) {
    throw new CustomIdTooLongError(`custom_id too long: ${id}`);
  }

  return id;
}

export interface IParsedCid {
  code: string;
  args: string[];
}

export function parseCid(raw: string): IParsedCid | null {
  if (raw.length === 0 || raw.length > MAX_CUSTOM_ID) {
    return null;
  }

  const [code = "", ...args] = raw.split(":");

  return /^[a-z]{2}$/.test(code) ? { code, args } : null;
}

// Whole non-negative integer argument, or null.
export function intArg(value: string | undefined): number | null {
  return value !== undefined && /^\d{1,9}$/.test(value) ? Number(value) : null;
}

/*
 * A time of day as a button argument: four digits, hours then minutes ("2230"; "2500" is 01:00 the next morning).
 * Four digits always, so it is never read as one of the whole hours ("22") buttons carried before quarter hours.
 */
export function clockId(minute: number): string {
  const hours = String(Math.floor(minute / 60)).padStart(2, "0");

  return `${hours}${String(minute % 60).padStart(2, "0")}`;
}

// A time argument as a minute of the day, or null. One or two digits is a whole hour, from a button sent before.
export function clockArg(value: string | undefined): number | null {
  if (value === undefined) {
    return null;
  }

  if (/^\d{1,2}$/.test(value)) {
    return Number(value) * 60;
  }

  const minutes = Number(value.slice(2));

  return /^\d{4}$/.test(value) && minutes < 60
    ? Number(value.slice(0, 2)) * 60 + minutes
    : null;
}

// A UUID argument (ids of our own tables), or null.
export function uuidArg(value: string | undefined): string | null {
  return value !== undefined &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)
    ? value
    : null;
}

// A calendar date argument, YYYY-MM-DD, or null.
export function dateArg(value: string | undefined): string | null {
  return value !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : null;
}
