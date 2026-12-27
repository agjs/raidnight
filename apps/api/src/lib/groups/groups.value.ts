import { type IModel } from "./groups.model";
import { gainOf, type Zone } from "./groups.profiles";
import { heldSlot, isPartyScored, isTaken } from "./groups.raid";
import { type Basis, type IBrought, type IEffect } from "./groups.types";
import {
  NEAR_YARDS,
  PARTY_WEIGHTS,
  REACH_SHARE,
} from "./groups.weights.constants";

// What the value of a party is counted from, worked out once per line-up.
export interface IPartyModel {
  zones: Zone[];
  // effect id to what it is worth to each player
  gains: ReadonlyMap<string, readonly number[]>;
  // per player: the party effects that run whatever else the player does
  always: IBrought[][];
  // per player and slot: the party effects of which the player runs one
  choices: IBrought[][][];
  pair: number;
}

// A party effect as one player runs it in one party.
export interface IRunning {
  effect: IEffect;
  provider: number;
  basis: Basis;
  value: number;
}

export interface IPartyResult {
  value: number;
  running: IRunning[];
}

function bySlot(options: IBrought[]): IBrought[][] {
  const slots = [...new Set(options.map((entry) => entry.effect.slot))];

  return slots.map((slot) =>
    options.filter((entry) => entry.effect.slot === slot)
  );
}

// A slot a raid-wide effect already uses is not offered to the party.
export function partyModelOf(
  model: IModel,
  taken: ReadonlySet<string>
): IPartyModel {
  const usable = model.players.map((seated) =>
    seated.brought.filter(
      (entry) =>
        isPartyScored(entry.effect) &&
        !isTaken(taken, seated.index, entry.effect)
    )
  );
  const effects = new Map(
    usable.flat().map((entry) => [entry.effect.id, entry.effect])
  );

  return {
    zones: model.players.map((seated) => seated.zone),
    gains: new Map(
      [...effects.keys()].map((id) => [
        id,
        model.players.map((seated) =>
          gainOf(PARTY_WEIGHTS[id], seated.profiles)
        ),
      ])
    ),
    always: usable.map((entries) =>
      entries.filter((entry) => heldSlot(entry.effect) === null)
    ),
    choices: usable.map((entries) =>
      bySlot(entries.filter((entry) => heldSlot(entry.effect) !== null))
    ),
    pair: model.pair,
  };
}

/*
 * The kind of each player: two players are of the same kind when they stand in the same place, gain the same from
 * every effect and bring the same effects. Exchanging two players of one kind changes no party's value.
 */
export function kindsOf(partyModel: IPartyModel): number[] {
  const idsOf = (entries: readonly IBrought[]): string =>
    entries.map((entry) => entry.effect.id).join(",");
  const gains = [...partyModel.gains.values()];
  const texts = partyModel.zones.map((zone, player) =>
    [
      zone,
      gains.map((perPlayer) => perPlayer[player] ?? 0).join(","),
      idsOf(partyModel.always[player] ?? []),
      (partyModel.choices[player] ?? []).map(idsOf).join(";"),
    ].join("|")
  );
  const kinds = [...new Set(texts)];

  return texts.map((text) => kinds.indexOf(text));
}

function runningOf(
  partyModel: IPartyModel,
  members: readonly number[],
  provider: number,
  brought: IBrought
): IRunning {
  const { effect } = brought;
  const gains = partyModel.gains.get(effect.id) ?? [];
  const home = partyModel.zones[provider];
  // what a member in the other camp counts for: less when the effect reaches 30 yards or less
  const across =
    effect.radius !== null && effect.radius <= NEAR_YARDS
      ? REACH_SHARE[effect.from]
      : 1;
  let value = 0;

  for (const member of members) {
    const isNear = partyModel.zones[member] === home;

    value += (gains[member] ?? 0) * (isNear ? 1 : across);
  }

  return { effect, provider, basis: brought.basis, value };
}

/*
 * The effects that count among those running: one of each, the best provider's, unless two of the same add up.
 * An effect that helps nobody in the party is left out.
 */
function counted(running: readonly IRunning[]): IRunning[] {
  const best = new Map<string, IRunning>();
  const stacked: IRunning[] = [];

  for (const entry of running) {
    if (entry.value <= 0) {
      continue;
    }

    if (entry.effect.stacks) {
      stacked.push(entry);
      continue;
    }

    const current = best.get(entry.effect.id);

    if (current === undefined || entry.value > current.value) {
      best.set(entry.effect.id, entry);
    }
  }

  return [...best.values(), ...stacked];
}

const total = (running: readonly IRunning[]): number =>
  running.reduce((sum, entry) => sum + entry.value, 0);

/*
 * Every way the players with a choice can each run one effect per slot: the best of them, the first on a tie.
 * `level` holds what each effect is worth as chosen so far, so a choice only counts for what it adds.
 */
function bestChoice(
  fixed: readonly IRunning[],
  choosers: readonly IRunning[][]
): IRunning[] {
  const forced = [
    ...fixed,
    ...choosers.flatMap((options) => (options.length === 1 ? options : [])),
  ];
  const open = choosers.filter((options) => options.length > 1);
  const level = new Map(
    counted(forced).map((entry) => [entry.effect.id, entry.value])
  );
  const picked: IRunning[] = [];
  let best: IRunning[] = [];
  let bestGain = -1;

  const walk = (depth: number, gain: number): void => {
    const options = open[depth];

    if (options === undefined) {
      if (gain > bestGain) {
        best = [...picked];
        bestGain = gain;
      }

      return;
    }

    for (const option of options) {
      const { id, stacks } = option.effect;
      const before = level.get(id) ?? 0;
      const added = stacks ? option.value : option.value - before;

      if (!stacks && added > 0) {
        level.set(id, option.value);
      }

      picked.push(option);
      walk(depth + 1, gain + Math.max(added, 0));
      picked.pop();

      if (!stacks && added > 0) {
        level.set(id, before);
      }
    }
  };

  walk(0, 0);

  return counted([...forced, ...best]);
}

function standingTogether(
  partyModel: IPartyModel,
  members: readonly number[]
): number {
  const front = members.filter(
    (member) => partyModel.zones[member] === "front"
  ).length;
  const back = members.length - front;

  return (
    partyModel.pair * ((front * (front - 1)) / 2 + (back * (back - 1)) / 2)
  );
}

/*
 * What one party is worth: the party effects its members run, each provider's choice made for the best total, plus
 * the pairs of members who stand together.
 */
export function evaluateParty(
  partyModel: IPartyModel,
  members: readonly number[]
): IPartyResult {
  const fixed = members.flatMap((member) =>
    (partyModel.always[member] ?? []).map((brought) =>
      runningOf(partyModel, members, member, brought)
    )
  );
  const choosers = members.flatMap((member) =>
    (partyModel.choices[member] ?? []).map((options) =>
      options.map((brought) => runningOf(partyModel, members, member, brought))
    )
  );
  const running = bestChoice(fixed, choosers);

  return {
    value: total(running) + standingTogether(partyModel, members),
    running,
  };
}
