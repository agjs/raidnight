import type { ICharacter } from "@/lib/character/Character.types";
import { canEquip } from "@/lib/loot/loot.equip";
import { scoreItem } from "@/lib/loot/loot.scoring";
import type {
  IItem,
  ILootSurvey,
  ISlotScore,
  StatWeights
} from "@/lib/loot/loot.types";

/** How many of the strongest pieces in a slot get a tag. */
const TAGGED_PER_SLOT = 2;

/** A piece gets a tag when it scores at least this share of the best piece in its slot. */
const CLOSE_TO_BEST = 0.8;

/**
 * What the character can equip and which pieces suit the spec, per item id. The same rule
 * as the server's.
 */
export function surveyOf(
  items: IItem[],
  character: ICharacter,
  weights: StatWeights,
  bisIds: number[]
): Map<number, ILootSurvey> {
  const survey = new Map<number, ILootSurvey>();
  const scoresBySlot = new Map<string, ISlotScore[]>();

  for (const item of items) {
    const equippable = canEquip(item, character.cls);
    const score = equippable ? scoreItem(item, weights) : 0;

    survey.set(item.id, {
      canEquip: equippable,
      score,
      tag: null,
      suggested: false,
      bestInSlot: equippable && bisIds.includes(item.id)
    });

    if (equippable) {
      const scores = scoresBySlot.get(item.slot) ?? [];

      scoresBySlot.set(item.slot, [...scores, { id: item.id, score }]);
    }
  }

  for (const [slot, scores] of scoresBySlot) {
    tagSlot(survey, slot, scores);
  }

  markBestInSlot(survey);

  return survey;
}

/** Tags the strongest pieces of one slot. A tier token is always suggested. */
function tagSlot(
  survey: Map<number, ILootSurvey>,
  slot: string,
  scores: ISlotScore[]
): void {
  const sorted = [...scores].sort((a, b) => b.score - a.score);
  const top = sorted[0]?.score ?? 0;

  for (const [rank, row] of sorted.entries()) {
    const entry = survey.get(row.id);

    if (entry === undefined) {
      continue;
    }

    if (slot === "token") {
      entry.suggested = true;
      entry.tag = "Your tier token";
    } else if (
      top > 0 &&
      rank < TAGGED_PER_SLOT &&
      row.score >= top * CLOSE_TO_BEST
    ) {
      entry.suggested = true;
      const rankWord = rank === 0 ? "Best" : "2nd best";

      entry.tag = `${rankWord} ${slot}`;
    }
  }
}

/** Best in slot overrides the slot tag, and it also counts as suggested. */
function markBestInSlot(survey: Map<number, ILootSurvey>): void {
  for (const entry of survey.values()) {
    if (entry.bestInSlot) {
      entry.suggested = true;
      entry.tag = "Best in slot";
    }
  }
}
