import { SIZE } from "./groups.constants";
import { keptPlan, planKey } from "./groups.memo";
import { modelOf, type IModel } from "./groups.model";
import { coverRaid } from "./groups.raid";
import { seatPlayers } from "./groups.search";
import { partyOf, raidSummaryOf } from "./groups.summary";
import { type IGroupPlan, type IParty, type IPlaying } from "./groups.types";
import { evaluateParty, partyModelOf } from "./groups.value";

/*
 * The in-game parties of five for one boss, and what the raid gets from them.
 *
 * Two decisions. First the raid-wide effects (Windfury, Battle Shout, the crit auras): which player runs which, so
 * that as much as possible is covered for the players of this line-up who gain. Then the party-only effects (mana
 * totems, paladin auras, a Shadow priest's Spirit, the Imp's Stamina): who sits with whom so that they reach the
 * players who gain from them. How it decides is in docs/product/party-effects.md.
 *
 * pinned: party numbers a leader chose (player id to party number). A pin to a party that does not exist for this
 * many players is ignored. Pinned players stay in their party; the rest are seated around them.
 * minParties: at least this many parties, so that a group a leader chose stays a group when players leave it.
 *
 * A plan is kept once worked out, so it must be read, not changed.
 */
export function groupPlan(
  playing: readonly IPlaying[],
  pinned: ReadonlyMap<string, number> = new Map(),
  minParties = 0
): IGroupPlan {
  return keptPlan(planKey(playing, pinned, minParties), () =>
    planFor(playing, pinned, minParties)
  );
}

function planFor(
  playing: readonly IPlaying[],
  pinned: ReadonlyMap<string, number>,
  minParties: number
): IGroupPlan {
  const model = modelOf(playing);
  const cover = coverRaid(model);

  if (playing.length === 0) {
    return { parties: [], raid: raidSummaryOf(model, cover, []), score: 0 };
  }

  const count = Math.max(Math.ceil(playing.length / SIZE), minParties);
  const partyModel = partyModelOf(model, cover.taken);
  const seating = seatPlayers({
    model,
    partyModel,
    pinnedTo: pinnedIndex(model, pinned, count),
    count,
  });
  const results = seating.map((members) => evaluateParty(partyModel, members));

  return {
    parties: seating.map((members, index) =>
      partyOf(
        model,
        partyModel,
        members,
        results[index]?.running ?? [],
        index + 1
      )
    ),
    raid: raidSummaryOf(
      model,
      cover,
      results.flatMap((result) => result.running)
    ),
    score: results.reduce((sum, result) => sum + result.value, 0),
  };
}

function pinnedIndex(
  model: IModel,
  pinned: ReadonlyMap<string, number>,
  count: number
): (index: number) => number | null {
  return (index) => {
    const number = pinned.get(model.players[index]?.player.id ?? "");

    return number !== undefined && number >= 1 && number <= count
      ? number - 1
      : null;
  };
}

export function partyGroups(
  playing: readonly IPlaying[],
  pinned: ReadonlyMap<string, number> = new Map(),
  minParties = 0
): IParty[] {
  return groupPlan(playing, pinned, minParties).parties;
}
