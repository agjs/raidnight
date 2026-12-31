import { REMOVAL_REASON_MAX, type IKept } from "../raids";
import { type IRaidWords } from "./removals.types";

/*
 * The words of a removal and an add-back: the decision record the leaders and the player read back, and the
 * notice the player gets. Pure, so the site's inbox, Discord and the record say one thing.
 */

/** The reason as it is kept: trimmed, on one line, null when nothing was written. */
export function reasonOf(input: string | undefined | null): string | null {
  const text = (input ?? "").replace(/\s+/g, " ").trim();

  return text === "" ? null : text.slice(0, REMOVAL_REASON_MAX);
}

export function keptCount(kept: IKept): number {
  return kept.reserves.length + kept.holds.length;
}

const DOES_NOT_COUNT = "It does not count against your record.";

/** The notice a removed player gets, as plain text: which raid and when, who, and the reason if one was given. */
export function removedText(input: {
  by: string;
  raid: IRaidWords;
  reason: string | null;
  kept: boolean;
}): string {
  const why = input.reason === null ? "" : ` Reason: "${input.reason}".`;
  const kept = input.kept
    ? " Your soft reserves and holds are kept in case you are added back."
    : "";

  return `${input.by} removed you from ${input.raid.name} on ${input.raid.when}.${why} ${DOES_NOT_COUNT}${kept}`;
}

/** The notice a player gets when a leader adds them back. */
export function addedBackText(input: {
  by: string;
  raid: IRaidWords;
  restored: boolean;
}): string {
  const back = input.restored ? " Your soft reserves and holds are back." : "";

  return `${input.by} added you back to ${input.raid.name} on ${input.raid.when}. You are signed up again.${back}`;
}

/** The decision record of a removal: the leaders see the reason, and that it is not held against the player. */
export function removedRecord(input: {
  name: string;
  by: string;
  raidName: string;
  reason: string | null;
  kept: IKept;
}): Record<string, unknown> {
  return {
    title: `${input.name} was removed from ${input.raidName} by ${input.by}`,
    rules: [
      input.reason === null
        ? "No reason was given"
        : `Reason: "${input.reason}"`,
      "A leader's decision, so it does not count against the player",
      `${input.kept.reserves.length} soft reserves and ${input.kept.holds.length} holds are kept in case they are added back`,
    ],
    removedBy: input.by,
    reason: input.reason,
  };
}

export function addedBackRecord(input: {
  name: string;
  by: string;
  raidName: string;
  kept: IKept;
}): Record<string, unknown> {
  return {
    title: `${input.name} was added back to ${input.raidName} by ${input.by}`,
    rules: [
      "Signed up again, as before the removal",
      `${input.kept.reserves.length} soft reserves and ${input.kept.holds.length} holds were brought back`,
    ],
    addedBackBy: input.by,
  };
}
