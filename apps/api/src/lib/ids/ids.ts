import { ApiErrors } from "../errors";
import { UUID_RE } from "./ids.constants";

// Ids of people and raids are UUID strings. Ties are broken by id; plain code-unit order keeps it the same everywhere.
export function byId(left: string, right: string): number {
  if (left < right) {
    return -1;
  }

  return left > right ? 1 : 0;
}

// An id read from an untyped payload (a job or an outbox row written by our own code). Throws when it is not a UUID.
export function uuidOf(value: unknown): string {
  if (typeof value === "string" && UUID_RE.test(value)) {
    return value;
  }

  throw ApiErrors.internal(`not an id: ${JSON.stringify(value)}`);
}
