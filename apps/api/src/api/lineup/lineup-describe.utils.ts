import { GROUP_CHANGED, ROLE_WORD } from "./lineup.constants";
import { type IPlannedBoss } from "./lineup.types";
import { groupNumbers } from "../../lib/lineup-edit/lineup-edit";
import { type Slot } from "../../lib/lineup-edit/lineup-edit.types";
import { countWords, isNameable } from "../../lib/words/words";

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

/*
 * One player's change on one boss: `full` is the line with the in-game group, `plain` the same without it, so
 * that the same move over many bosses is seen as one even when the group differs from boss to boss.
 */
export interface IBossMove {
  boss: string;
  full: string;
  plain: string;
}

/*
 * A player's moves as the lines of their record and the words of their notice. Up to three bosses are a line
 * each; more are counted: "8 bosses: moved from tank to healer". The raid page shows every boss.
 */
export function moveWords(moves: IBossMove[]): {
  rules: string[];
  notice: string;
} {
  const [only] = moves;

  if (moves.length === 1 && only !== undefined) {
    const line = `${only.boss}: ${only.full}`;

    return { rules: [line], notice: line };
  }

  const kinds = [...new Set(moves.map((move) => move.plain))];
  const bosses = countWords(moves.length, "boss", "bosses");
  const [kind] = kinds;
  const notice =
    kinds.length === 1 && kind !== undefined
      ? `${kind} on ${bosses}`
      : `your place changed on ${bosses}`;

  if (isNameable(moves)) {
    return {
      rules: moves.map((move) => `${move.boss}: ${move.full}`),
      notice,
    };
  }

  return {
    rules: isNameable(kinds)
      ? kinds.map((plain) => kindLine(moves, plain))
      : [`${bosses}: place changed`],
    notice,
  };
}

// One kind of move among many: the boss by name when it is the only one, else how many bosses.
function kindLine(moves: IBossMove[], plain: string): string {
  const same = moves.filter((move) => move.plain === plain);
  const [only] = same;

  return same.length === 1 && only !== undefined
    ? `${only.boss}: ${only.full}`
    : `${countWords(same.length, "boss", "bosses")}: ${plain}`;
}

// Pure: each affected player's moves, one per boss they moved on.
export function changeMovesByCharacter(
  perBoss: IPlannedBoss[],
  clearing: boolean
): Map<string, IBossMove[]> {
  const moves = new Map<string, IBossMove[]>();
  const suffix = clearing ? " (back to the planner's choice)" : "";

  for (const planned of perBoss) {
    const groupsBefore = groupNumbers(planned.before);
    const groupsAfter = groupNumbers(planned.after);

    for (const characterId of planned.changed) {
      const before = planned.before.lineup[characterId] ?? "out";
      const after = planned.after.lineup[characterId] ?? "out";
      const full =
        describeMove(
          before,
          after,
          groupsBefore.get(characterId),
          groupsAfter.get(characterId)
        ) ?? GROUP_CHANGED;
      const plain =
        describeMove(before, after, undefined, undefined) ?? GROUP_CHANGED;

      moves.set(characterId, [
        ...(moves.get(characterId) ?? []),
        {
          boss: planned.boss.name,
          full: `${full}${suffix}`,
          plain: `${plain}${suffix}`,
        },
      ]);
    }
  }

  return moves;
}
