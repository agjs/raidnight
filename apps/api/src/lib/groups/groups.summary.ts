import { type IModel } from "./groups.model";
import { type ICover, type IRaidCover } from "./groups.raid";
import {
  type IAssignment,
  type IAssumption,
  type IEffect,
  type IParty,
  type IPartyEffect,
  type IRaidSummary,
} from "./groups.types";
import { type IPartyModel, type IRunning } from "./groups.value";
import { type Role } from "../roles/roles.types";

// One effect a player runs, for the party or for the raid.
interface IRun {
  effect: IEffect;
  provider: number;
  isAssumed: boolean;
}

const countPhrase = (count: number, one: string, many: string): string =>
  count === 0 ? "" : `${count} ${count === 1 ? one : many}`;

// What an effect does, as a player reads it when pointing at its name.
export const saysOf = (effect: IEffect) => ({
  gives: effect.gives,
  numbers: effect.numbers,
});

const idOf = (model: IModel, index: number): string =>
  model.players[index]?.player.id ?? "";

// "2 tanks, 1 healer, 2 melee": the roles in a party, in the order the reason lists them.
function countsOf(model: IModel, members: readonly number[]): string {
  const countOf = (role: Role) =>
    members.filter((member) => model.players[member]?.player.role === role)
      .length;

  return [
    countPhrase(countOf("tank"), "tank", "tanks"),
    countPhrase(countOf("healer"), "healer", "healers"),
    countPhrase(countOf("melee"), "melee", "melee"),
    countPhrase(countOf("ranged"), "ranged", "ranged"),
  ]
    .filter((phrase) => phrase !== "")
    .join(", ");
}

function partyEffectOf(
  model: IModel,
  partyModel: IPartyModel,
  members: readonly number[],
  running: IRunning
): IPartyEffect {
  const gains = partyModel.gains.get(running.effect.id) ?? [];

  return {
    id: running.effect.id,
    name: running.effect.name,
    ...saysOf(running.effect),
    provider: idOf(model, running.provider),
    gains: members
      .filter((member) => (gains[member] ?? 0) > 0)
      .map((member) => idOf(model, member)),
    assumed: running.basis === "assumed",
    needs: running.effect.needs,
  };
}

// One party as it is shown: its members in line-up order, the effects that run in it, and a line of text.
export function partyOf(
  model: IModel,
  partyModel: IPartyModel,
  members: readonly number[],
  running: readonly IRunning[],
  number: number
): IParty {
  const counts = countsOf(model, members);
  const effects = [...running]
    .sort((left, right) => right.value - left.value)
    .map((entry) => partyEffectOf(model, partyModel, members, entry));
  const names = [...new Set(effects.map((effect) => effect.name))];

  return {
    number,
    members: members.map((member) => idOf(model, member)),
    reason: names.length === 0 ? counts : `${counts} · ${names.join(", ")}`,
    effects,
  };
}

function assignmentsOf(model: IModel, runs: readonly IRun[]): IAssignment[] {
  const providers = [...new Set(runs.map((run) => run.provider))].sort(
    (left, right) => left - right
  );

  return providers.map((provider) => ({
    player: idOf(model, provider),
    effects: runs
      .filter((run) => run.provider === provider)
      .map((run) => ({
        id: run.effect.id,
        name: run.effect.name,
        ...saysOf(run.effect),
        reach: run.effect.reach,
        needs: run.effect.needs,
        assumed: run.isAssumed,
      })),
  }));
}

function assumptionsOf(model: IModel, runs: readonly IRun[]): IAssumption[] {
  return runs
    .filter((run) => run.isAssumed && run.effect.talent !== null)
    .map((run) => ({
      player: idOf(model, run.provider),
      talent: run.effect.talent?.name ?? run.effect.name,
    }));
}

const runOfCover = (cover: ICover): IRun => ({
  effect: cover.effect,
  provider: cover.provider,
  isAssumed: cover.basis === "assumed",
});

const runOfRunning = (running: IRunning): IRun => ({
  effect: running.effect,
  provider: running.provider,
  isAssumed: running.basis === "assumed",
});

// The raid's side of the plan: what is covered and by whom, what is missing, and what each provider is asked to run.
export function raidSummaryOf(
  model: IModel,
  cover: IRaidCover,
  running: readonly IRunning[]
): IRaidSummary {
  const runs = [...cover.covered.map(runOfCover), ...running.map(runOfRunning)];

  return {
    covered: cover.covered.map((entry) => ({
      id: entry.effect.id,
      name: entry.effect.name,
      provider: idOf(model, entry.provider),
      gains: entry.gains,
      assumed: entry.basis === "assumed",
    })),
    options: cover.options.map((option) => ({
      id: option.effect.id,
      name: option.effect.name,
      ...saysOf(option.effect),
      provider: idOf(model, option.provider),
      gains: option.gains,
      needs: option.effect.needs ?? "",
    })),
    duplicates: cover.duplicates.map((duplicate) => ({
      id: duplicate.effect.id,
      name: duplicate.effect.name,
      ...saysOf(duplicate.effect),
      provider: idOf(model, duplicate.provider),
      sameAs: duplicate.sameAs?.name ?? "",
    })),
    missing: cover.missing,
    assignments: assignmentsOf(model, runs),
    assumptions: assumptionsOf(model, runs),
  };
}
