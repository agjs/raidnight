/*
 * Assertions for the smoke checks. A failed assertion throws, and the runner prints the message as the FAIL line.
 */

export function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

// Returns the value, or throws when a lookup in the server's answer found nothing.
export function must<T>(value: T | undefined, message: string): T {
  if (value === undefined) {
    throw new Error(message);
  }

  return value;
}

// Expects the call to be refused: it must reject, which is what a role without the right permission gets.
export async function refused(
  promise: Promise<unknown>,
  what: string
): Promise<void> {
  let result: "resolved" | "rejected" = "resolved";

  try {
    await promise;
  } catch {
    result = "rejected";
  }

  assert(result === "rejected", `${what} should be refused for this role`);
}
