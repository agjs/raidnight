import { type IEditor, type Ask } from "./lineup.types";
import {
  breaksOf,
  bossAt,
  planChangeOrNull,
  stateOf,
} from "./lineup-plan.utils";
import { optionsFor, swapOption } from "../../lib/lineup-edit/lineup-edit";
import { type IPin } from "../../lib/lineup-edit/lineup-edit.types";

export interface IPlayerOption {
  action: Ask;
  title: string;
  hint: string;
  note: string | null;
  breaks: string[];
  skipped: string[];
}

// Every option for one player on this boss, each with what it breaks (over this boss, or the later ones too).
export function optionsForPlayer(
  ed: IEditor,
  bossPosition: number,
  id: string,
  later: boolean,
  onlyGroups: boolean
): IPlayerOption[] {
  const first = bossPosition - 1;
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
  const first = bossPosition - 1;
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
  };
}
