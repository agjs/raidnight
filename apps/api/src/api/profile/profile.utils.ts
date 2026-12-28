import { HOUR_MS, QUARTER_MS } from "../../lib/time/time.constants";
import { localParts, utcWeekday } from "../../lib/time/time";
import { groupOf } from "../../lib/roles/roles";
import { type ICharacterRow } from "../raids";

/** Collapses whitespace, trims and caps the length. Empty text is stored as null. */
export function cleanText(text: string | null | undefined, max: number) {
  const collapsed = (text ?? "").replace(/\s+/g, " ").trim().slice(0, max);

  return collapsed === "" ? null : collapsed;
}

/** Midnight UTC on the Monday of the week the instant falls in. */
function mondayUtcOf(nowMs: number): number {
  const now = new Date(nowMs);
  const midnightUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  return midnightUtc - utcWeekday(nowMs) * 24 * HOUR_MS;
}

/** A UTC quarter as the local weekday and minute of the day it starts at, this week in the given zone. */
export function utcSlotToLocal(
  timeZone: string,
  weekday: number,
  quarter: number,
  nowMs: number
) {
  const instant =
    mondayUtcOf(nowMs) + weekday * 24 * HOUR_MS + quarter * QUARTER_MS;
  const parts = localParts(timeZone, instant);

  return { weekday: parts.weekday, minute: parts.hour * 60 + parts.minute };
}

export function characterView(character: ICharacterRow) {
  return {
    id: character.id,
    firstName: character.firstName,
    surname: character.surname,
    region: character.region,
    faction: character.faction,
    cls: character.cls,
    mainRole: character.mainRole,
    secondRole: character.secondRole,
    secondSpec: character.secondSpec,
    switchOk: character.switchOk,
    spec: character.spec,
    group: groupOf(character.mainRole),
  };
}

/** Whether the runtime knows the IANA zone name. */
export function isKnownTimeZone(timeZone: string): boolean {
  try {
    return (
      new Intl.DateTimeFormat("en-US", { timeZone }).resolvedOptions().timeZone
        .length > 0
    );
  } catch {
    return false;
  }
}
