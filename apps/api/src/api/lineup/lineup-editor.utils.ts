import { type ICharacterRow } from "../raids";
import { ROLES } from "../../lib/roles/roles.constants";
import {
  type IEditPlayer,
  type IPin,
  type Lineup,
  type Slot,
} from "../../lib/lineup-edit/lineup-edit.types";

const SLOTS: readonly Slot[] = [...ROLES, "out"];

// Rows keep the slot as text; this returns the slot it names, or undefined for anything else.
export function parseSlot(value: string): Slot | undefined {
  return SLOTS.find((slot) => slot === value);
}

export function playerOf(character: ICharacterRow): IEditPlayer {
  return {
    id: character.id,
    name: character.firstName,
    cls: character.cls,
    main: character.mainRole,
    second: character.secondRole,
    canSwitch: character.switchOk,
  };
}

// The planner's line-up for every boss: each boss starts empty, then each plan entry places one player.
export function autoLineupsOf(
  bosses: { id: number }[],
  entries: { bossId: number; characterId: string; role: string }[]
): Map<number, Lineup> {
  const auto = new Map<number, Lineup>(bosses.map((boss) => [boss.id, {}]));

  for (const entry of entries) {
    const lineup = auto.get(entry.bossId);
    const slot = parseSlot(entry.role);

    if (lineup !== undefined && slot !== undefined) {
      lineup[entry.characterId] = slot;
    }
  }

  return auto;
}

// The leaders' pins, grouped by boss.
export function pinsOf(
  rows: {
    bossId: number;
    characterId: string;
    role: string;
    partyNumber: number | null;
  }[]
): Map<number, Map<string, IPin>> {
  const pins = new Map<number, Map<string, IPin>>();

  for (const row of rows) {
    const slot = parseSlot(row.role);

    if (slot === undefined) {
      continue;
    }

    const bossPins = pins.get(row.bossId) ?? new Map<string, IPin>();

    bossPins.set(row.characterId, { role: slot, party: row.partyNumber });
    pins.set(row.bossId, bossPins);
  }

  return pins;
}
