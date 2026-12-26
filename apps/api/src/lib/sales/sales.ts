import { SALE_PRICE_MAX, SALE_NOTE_MAX } from "./sales.constants";

/** Yes votes needed: more than half of the players who may vote. Nobody to ask means it cannot pass. */
export function votesNeeded(voters: number): number {
  return voters <= 0 ? 1 : Math.floor(voters / 2) + 1;
}

/** Where a vote stands. It passes as soon as yes reaches the majority and fails once it no longer can. */
export function tally(
  voters: number,
  yes: number,
  no: number
): { needed: number; outcome: "open" | "passed" | "failed" } {
  const needed = votesNeeded(voters);

  if (voters > 0 && yes >= needed) {
    return { needed, outcome: "passed" };
  }

  if (voters - no < needed) {
    return { needed, outcome: "failed" };
  }

  return { needed, outcome: "open" };
}

export function salePrice(
  raw: unknown
): { ok: true; gold: number } | { ok: false; error: string } {
  const gold = typeof raw === "number" ? raw : Number(raw);

  if (!Number.isInteger(gold) || gold < 1) {
    return {
      ok: false,
      error: "the price is a whole number of gold, at least 1",
    };
  }

  if (gold > SALE_PRICE_MAX) {
    return { ok: false, error: `the price is at most ${SALE_PRICE_MAX} gold` };
  }

  return { ok: true, gold };
}

export function saleNote(
  raw: string | null | undefined
): { ok: true; note: string | null } | { ok: false; error: string } {
  const note = (raw ?? "").trim();

  if (note.length === 0) {
    return { ok: true, note: null };
  }

  if (note.length > SALE_NOTE_MAX || /[\r\n]/.test(note)) {
    return {
      ok: false,
      error: `the note is one line of at most ${SALE_NOTE_MAX} characters`,
    };
  }

  return { ok: true, note };
}

export const gold = (amount: number) => `${amount.toLocaleString("en-GB")}g`;

/** "For sale: <item>, 500g": the one line the bot and the site use. */
export const saleLine = (itemName: string, price: number) =>
  `For sale: ${itemName}, ${gold(price)}`;
