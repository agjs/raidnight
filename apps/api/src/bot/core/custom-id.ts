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
