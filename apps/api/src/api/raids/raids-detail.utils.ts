import { type IChange, type IFacts, type PlanRow } from "./raids-detail.types";
import { isRole } from "./raids-roles.utils";
import { groupPlan } from "../../lib/groups/groups";
import { playingAs } from "../../lib/groups/groups.kit";
import { type IGroupCharacter } from "../../lib/groups/groups.types";
import { factorValues, scoreOf } from "../../lib/priorities/priorities";
import {
  type FactorKey,
  type IGearRange,
  type Weights,
} from "../../lib/priorities/priorities.types";
import { type Slot } from "../../lib/lineup-edit/lineup-edit.types";
import { groupOf } from "../../lib/roles/roles";
import { type Role, type Needs } from "../../lib/roles/roles.types";
import { HOUR_MS } from "../../lib/time/time.constants";

// Loads stored rows and turns them into the inputs the domain engines take. No rules live here.
export const SIX_WEEKS_MS = 42 * 24 * HOUR_MS;

interface IBossRecord {
  id: number;
  position: number;
  name: string;
  guide: string | null;
  needTanks: number;
  needHealers: number;
  needDamage: number;
}

interface INameOf {
  name: string;
  cls: string;
}

interface ISeat {
  id: string;
  name: string;
  cls: string;
  protected: boolean;
  pinned: boolean;
}

// Max line-up need per group across the raid's bosses: what a full roster must have.
export function raidNeeds(
  bosses: { needTanks: number; needHealers: number; needDamage: number }[]
): Needs {
  return {
    tank: Math.max(...bosses.map((bisEntry) => bisEntry.needTanks)),
    healer: Math.max(...bosses.map((bisEntry) => bisEntry.needHealers)),
    damage: Math.max(...bosses.map((bisEntry) => bisEntry.needDamage)),
  };
}

function emptyLineup(): Record<Slot, ISeat[]> {
  return { tank: [], healer: [], melee: [], ranged: [], out: [] };
}

function seatsOf(
  rows: PlanRow[],
  names: Map<string, INameOf>
): Record<Slot, ISeat[]> {
  const lineup = emptyLineup();

  for (const row of rows) {
    const person = names.get(row.characterId) ?? {
      name: "a player",
      cls: "",
    };

    lineup[row.role].push({
      id: row.characterId,
      name: person.name,
      cls: person.cls,
      protected: row.protected,
      pinned: row.pinned,
    });
  }

  return lineup;
}

/*
 * The in-game groups of one boss and what the raid gets from them. Every player sits in the group the plan rows
 * give them (the planner's seating with the leaders' pins on it), so the page, the editor and the addon show the
 * same groups; what is worked out here is which effects run in each and who runs them.
 */
function groupsOf(
  rows: PlanRow[],
  playing: { characterId: string; role: Role }[],
  names: Map<string, INameOf>,
  characters: ReadonlyMap<string, IGroupCharacter>
) {
  const seated = new Map(
    rows.flatMap((row) =>
      row.partyNumber === null
        ? []
        : [[row.characterId, row.partyNumber] as const]
    )
  );
  const plan = groupPlan(
    playing.map((row) =>
      playingAs(row.characterId, row.role, characters.get(row.characterId))
    ),
    seated,
    Math.max(0, ...seated.values())
  );

  return {
    buffs: plan.raid,
    groups: plan.parties.map((group) => ({
      number: group.number,
      reason: group.reason,
      effects: group.effects,
      members: group.members.flatMap((id) => {
        const row = playing.find((pick) => pick.characterId === id);

        if (!row) {
          return [];
        }

        return [
          {
            id,
            name: names.get(id)?.name ?? "a player",
            cls: names.get(id)?.cls ?? "",
            role: row.role,
          },
        ];
      }),
    })),
  };
}

// What moved between the boss before and this one. Only a move across a group (tank, healer, damage) is a switch.
function changesBetween(
  prev: Record<string, Slot>,
  current: Record<string, Slot>,
  names: Map<string, INameOf>
): IChange[] {
  const changes: IChange[] = [];

  for (const id of new Set([...Object.keys(prev), ...Object.keys(current)])) {
    const before = prev[id] ?? "out";
    const after = current[id] ?? "out";
    const name = names.get(id)?.name ?? id;

    if (before === after) {
      continue;
    }

    if (before === "out") {
      changes.push({ id, name, kind: "in", to: after });
    } else if (after === "out") {
      changes.push({ id, name, kind: "out", from: before });
    } else if (groupOf(before) !== groupOf(after)) {
      changes.push({ id, name, kind: "switch", from: before, to: after });
    }
  }

  return changes;
}

/*
 * Per boss: lineup by role, in-game groups with their buffs, and the changes from the boss before. A boss killed on
 * an earlier night keeps its number in the list, with nobody on it; the changes skip it.
 */
export function bossViews(
  bosses: IBossRecord[],
  plan: PlanRow[],
  names: Map<string, INameOf>,
  characters: ReadonlyMap<string, IGroupCharacter>,
  down: readonly number[] = []
) {
  let prev: Record<string, Slot> | null = null;

  return bosses.map((boss) => {
    const isDown = down.includes(boss.position);
    const rows = isDown ? [] : plan.filter((pick) => pick.bossId === boss.id);
    const playing = rows.flatMap((row) =>
      isRole(row.role) ? [{ characterId: row.characterId, role: row.role }] : []
    );
    const current: Record<string, Slot> = Object.fromEntries(
      rows.map((row) => [row.characterId, row.role] as const)
    );
    const changes = prev && !isDown ? changesBetween(prev, current, names) : [];

    if (!isDown) {
      prev = current;
    }

    return {
      position: boss.position,
      name: boss.name,
      guide: boss.guide,
      down: isDown,
      needs: {
        tank: boss.needTanks,
        healer: boss.needHealers,
        damage: boss.needDamage,
      },
      lineup: seatsOf(rows, names),
      ...groupsOf(rows, playing, names, characters),
      changes,
    };
  });
}

export function weightsOf(
  row: { weights: Record<string, number> } | undefined
): Weights {
  return row?.weights ?? {};
}

export function scoreFor(
  facts: IFacts,
  roleShort: boolean,
  weights: Weights,
  gearRange: IGearRange | null
): { score: number; values: Record<FactorKey, number> } {
  const values = factorValues(
    {
      benched: facts.benched,
      attended: facts.attended,
      of: facts.of,
      gear: facts.gear,
      roleShort,
      logs: facts.logs,
    },
    gearRange
  );

  return { score: scoreOf(values, weights), values };
}

/** A stored text value that was actually filled in: not missing, not empty. */
export function hasText(value: string | null): value is string {
  return value !== null && value !== "";
}

/** A leader's pin on a player: "in", "out", or none. */
export function pinOf(value: string | null | undefined): "in" | "out" | null {
  return value === "in" || value === "out" ? value : null;
}
