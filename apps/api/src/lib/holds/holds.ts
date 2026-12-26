import { HOLD_REASON_MAX } from "./holds.constants";

// A reason is optional; when given it is trimmed and must fit on one line of a notice.
export function holdReason(
  raw: string | null | undefined
): { ok: true; reason: string | null } | { ok: false; error: string } {
  const reason = (raw ?? "").trim();

  if (reason.length === 0) {
    return { ok: true, reason: null };
  }

  if (reason.length > HOLD_REASON_MAX) {
    return {
      ok: false,
      error: `the reason is at most ${HOLD_REASON_MAX} characters`,
    };
  }

  if (/[\r\n]/.test(reason)) {
    return { ok: false, error: "the reason is one line" };
  }

  return { ok: true, reason };
}

// "Held: <item> for <name>": the one line the bot and the site use for a hold.
export function holdLine(itemName: string, heldFor: string): string {
  return `Held: ${itemName} for ${heldFor}`;
}

// A raid is frozen for holds once its start time has passed (same moment reserves lock by default).
export function holdsFrozen(startsAt: number, now: number): boolean {
  return now >= startsAt;
}
