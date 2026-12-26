import { gunzipSync, inflateRawSync, inflateSync } from "node:zlib";
import { PACKED_PREFIX, MAX_JSON, MAX_TEXT, PREFIX } from "./addon.constants";
import { type Unpacked } from "./addon.types";
import { requireAt } from "../collections/require";

const ENVELOPE_RE = /^(\w+):([0-9a-fA-F]+):([A-Za-z0-9+/=]+)$/;
const ADLER_MODULUS = 65521;

export class Bad extends Error {}

export const bad = (what: string): never => {
  throw new Bad(what);
};

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// The field as an object, or a refusal naming what it was meant to be.
export const objectOf = (
  value: unknown,
  what: string
): Record<string, unknown> => (isObject(value) ? value : bad(what));

export const int = (
  value: unknown,
  what: string,
  min = 0,
  max = Number.MAX_SAFE_INTEGER
): number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max
    ? value
    : bad(what);

export const str = (value: unknown, what: string, max = 120): string =>
  typeof value === "string" && value.length > 0 && value.length <= max
    ? value
    : bad(what);

// The addon writes an empty Lua table as [], whatever it stands for.
export const list = (value: unknown, what: string, max: number): unknown[] => {
  if (value === undefined) {
    return [];
  }

  return Array.isArray(value) && value.length <= max ? value : bad(what);
};

// A two-or-more-part row of a list, as the addon writes it, with exactly `length` parts.
export const partsOf = (
  value: unknown,
  what: string,
  length: number
): unknown[] =>
  Array.isArray(value) && value.length === length ? value : bad(what);

export const fold = (text: string): string =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, " ");

/*
 * The game calls its method "Deflate"; which container it writes is not documented, so each is tried. The
 * checksum of the JSON decides whether the result is right.
 */
function inflate(bytes: Uint8Array): Uint8Array | null {
  for (const attempt of [inflateRawSync, inflateSync, gunzipSync]) {
    try {
      return new Uint8Array(attempt(bytes, { maxOutputLength: MAX_JSON }));
    } catch {
      /* not this container, or too large */
    }
  }

  return null;
}

// Adler-32, written as the two 16-bit sums the addon writes in hex.
function adler32(bytes: Uint8Array): string {
  let sumA = 1;
  let sumB = 0;

  for (const byte of bytes) {
    sumA = (sumA + byte) % ADLER_MODULUS;
    sumB = (sumB + sumA) % ADLER_MODULUS;
  }

  return (
    sumB.toString(16).padStart(4, "0") + sumA.toString(16).padStart(4, "0")
  );
}

export function pack(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));

  return `${PREFIX}:${adler32(bytes)}:${Buffer.from(bytes).toString("base64")}`;
}

const failure = (error: string): { ok: false; error: string } => ({
  ok: false,
  error,
});

// The bytes the checksum is taken over: the body as sent, or inflated first when the prefix says it is packed.
function verifiedBytes(
  prefix: string,
  packedBody: string,
  checksum: string
): Uint8Array | null {
  const body = new Uint8Array(Buffer.from(packedBody, "base64"));
  const bytes = prefix === PACKED_PREFIX ? inflate(body) : body;

  return bytes !== null && adler32(bytes) === checksum.toLowerCase()
    ? bytes
    : null;
}

function decodeJson(bytes: Uint8Array): Unpacked {
  try {
    const value: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    );

    return { ok: true, value };
  } catch {
    return failure("The text could not be read.");
  }
}

export function unpack(text: string): Unpacked {
  if (text.length > MAX_TEXT) {
    return failure("That text is far too long to be from the addon.");
  }

  const clean = text.replace(/\s+/g, "");

  if (clean === "") {
    return failure("There is nothing to read.");
  }

  const match = ENVELOPE_RE.exec(clean);

  if (match === null) {
    return failure("That is not text from the addon. Copy the report again.");
  }

  const prefix = requireAt(match, 1, "the prefix");

  if (prefix !== PREFIX && prefix !== PACKED_PREFIX) {
    return failure("That text is from a newer addon than this site knows.");
  }

  const bytes = verifiedBytes(
    prefix,
    requireAt(match, 3, "the packed body"),
    requireAt(match, 2, "the checksum")
  );

  return bytes === null
    ? failure("The text is incomplete or damaged. Copy all of it again.")
    : decodeJson(bytes);
}
