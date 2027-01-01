import { type IEditor, type Ask } from "./lineup.types";
import {
  breaksOf,
  bossAt,
  bossIndexOf,
  planChangeOrNull,
  stateOf,
} from "./lineup-plan.utils";
import { breaksPreview, skippedPreview } from "./lineup-summary.utils";
import { optionsFor, swapOption } from "../../lib/lineup-edit/lineup-edit";
import { type IPin } from "../../lib/lineup-edit/lineup-edit.types";

export interface IPlayerOption {
  action: Ask;
  title: string;
  hint: string;
  note: string | null;
  // every break and every skipped boss, line by line: the detail behind the two short lines below
  breaks: string[];
  skipped: string[];
  // what the move leaves short, in one line ("Leaves each a tank short"), or null when it breaks nothing
  breaksLine: string | null;
  // the later bosses the move is not made on, in one line ("Not on 5 bosses"), or null
  skippedLine: string | null;
}

// Every option for one player on this boss, each with what it breaks (over this boss, or the later ones too).
export function optionsForPlayer(
  ed: IEditor,
  bossPosition: number,
  id: string,
  later: boolean,
  onlyGroups: boolean
): IPlayerOption[] {
  const first = bossIndexOf(ed, bossPosition);
  const boss = bossAt(ed, bossPosition);
  const pins = ed.pins.get(boss.id) ?? new Map<string, IPin>();
  const state = stateOf(ed, boss.id, pins);
  const planner = optionsFor(state, ed.players, boss.needs, id).map(
    (option) => ({
      ask: option.action,
      title: option.title,
      hint: option.hint,
      note: option.note,
    })
  );
  const clearing = pins.has(id)
    ? [
        {
          ask: { kind: "clear" } as const,
          title: "Clear the pin",
          hint: "Go back to the planner's choice",
          note: null,
        },
      ]
    : [];

  return [...planner, ...clearing]
    .filter((option) => !onlyGroups || option.ask.kind === "group")
    .flatMap((option) => {
      const plan = planChangeOrNull(ed, first, later, id, option.ask);

      if (plan === null) {
        return [];
      }

      return [
        {
          action: option.ask,
          title: option.title,
          hint: option.hint,
          note: option.note,
          breaks: breaksOf(plan),
          skipped: plan.skipped,
          breaksLine: breaksPreview(plan),
          skippedLine: skippedPreview(plan),
        },
      ];
    });
}

// The swap a leader would make between two players on this boss, with what it breaks; null when it cannot be made.
export function swapPreview(
  ed: IEditor,
  bossPosition: number,
  id: string,
  withId: string,
  later: boolean
): IPlayerOption | null {
  const first = bossIndexOf(ed, bossPosition);
  const boss = bossAt(ed, bossPosition);
  const state = stateOf(
    ed,
    boss.id,
    ed.pins.get(boss.id) ?? new Map<string, IPin>()
  );
  const option = swapOption(state, ed.players, boss.needs, id, withId);

  if (!option) {
    return null;
  }

  const plan = planChangeOrNull(ed, first, later, id, {
    kind: "swap",
    with: withId,
  });

  if (plan === null) {
    return null;
  }

  return {
    action: option.action,
    title: option.title,
    hint: option.hint,
    note: option.note,
    breaks: breaksOf(plan),
    skipped: plan.skipped,
    breaksLine: breaksPreview(plan),
    skippedLine: skippedPreview(plan),
  };
}
