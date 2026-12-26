import { ROLE_WORD } from "./lineup.constants";
import { type IPlannedBoss } from "./lineup.types";
import { groupNumbers } from "../../lib/lineup-edit/lineup-edit";
import { type Slot } from "../../lib/lineup-edit/lineup-edit.types";

// Words for one player's change on one boss, from their slot and group before and after. Null when nothing moved.
export function describeMove(
  before: Slot,
  after: Slot,
  groupBefore: number | undefined,
  groupAfter: number | undefined
): string | null {
  if (before === after && groupBefore === groupAfter) {
    return null;
  }

  const group = groupAfter === undefined ? "" : ` in group ${groupAfter}`;

  if (before === "out" && after !== "out") {
    return `brought in as ${ROLE_WORD[after]}${group}`;
  }

  if (before !== "out" && after === "out") {
    return "sits out";
  }

  if (before !== "out" && after !== "out" && before !== after) {
    return `moved from ${ROLE_WORD[before]} to ${ROLE_WORD[after]}${group}`;
  }

  return `moved to group ${String(groupAfter)}`;
}

// Pure: each affected player's lines for the record, one per boss they moved on.
export function changeRulesByCharacter(
  perBoss: IPlannedBoss[],
  clearing: boolean
): Map<string, string[]> {
  const rules = new Map<string, string[]>();

  for (const planned of perBoss) {
    const groupsBefore = groupNumbers(planned.before);
    const groupsAfter = groupNumbers(planned.after);

    for (const characterId of planned.changed) {
      const text = describeMove(
        planned.before.lineup[characterId] ?? "out",
        planned.after.lineup[characterId] ?? "out",
        groupsBefore.get(characterId),
        groupsAfter.get(characterId)
      );
      const suffix = clearing ? " (back to the planner's choice)" : "";
      const line = `${planned.boss.name}: ${text ?? "group changed"}${suffix}`;

      rules.set(characterId, [...(rules.get(characterId) ?? []), line]);
    }
  }

  return rules;
}
