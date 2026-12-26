import { ApiErrors } from "../errors";
import { DEFAULT_MINIMUMS, FACTORS, NO_DATA_YET } from "./priorities.constants";
import {
  type FactorKey,
  type IFactorFacts,
  type Weights,
} from "./priorities.types";

export const AVAILABLE_FACTORS = FACTORS.filter(
  (factor) => !NO_DATA_YET.includes(factor.key)
);

// The weights as the factors that count see them: unavailable factors are 0.
export function availableWeights(weights: Weights): Weights {
  const available: Weights = { ...weights };

  for (const key of NO_DATA_YET) {
    available[key] = 0;
  }

  return available;
}

export const BUILTIN_PRESETS = [
  {
    slug: "balanced",
    name: "Balanced",
    about:
      "A bit of everything: waiting, role need and showing up count most; gear counts a little.",
    weights: {
      waited: 5,
      role_need: 6,
      attendance: 5,
      gear: 3,
      logs: 0,
      prepared: 3,
      crafted: 1,
    },
    minimums: DEFAULT_MINIMUMS,
  },
  {
    slug: "casual",
    name: "Casual",
    about:
      "Everyone gets a turn. Whoever waited longest plays; gear and logs are ignored.",
    weights: {
      waited: 8,
      role_need: 6,
      attendance: 2,
      gear: 0,
      logs: 0,
      prepared: 1,
      crafted: 0,
    },
    minimums: DEFAULT_MINIMUMS,
  },
  {
    slug: "sweaty",
    name: "Sweaty",
    about:
      "Best group for the kill: gear and logs decide; waiting barely counts.",
    weights: {
      waited: 1,
      role_need: 5,
      attendance: 5,
      gear: 8,
      logs: 8,
      prepared: 7,
      crafted: 4,
    },
    minimums: DEFAULT_MINIMUMS,
  },
] as const;

const GEAR_SCORE_FLOOR = 2100;
const GEAR_SCORE_RANGE = 700;

export function factorValues(facts: IFactorFacts): Record<FactorKey, number> {
  return {
    waited: Math.min(1, facts.benched / 3),
    role_need: facts.roleShort ? 1 : 0.5,
    attendance: facts.of > 0 ? facts.attended / facts.of : 0,
    gear: gearValue(facts.gear),
    logs: clamp01(facts.logs ?? 0),
    prepared: 0,
    crafted: 0,
  };
}

function gearValue(gear: number | null): number {
  return gear === null
    ? 0
    : clamp01((gear - GEAR_SCORE_FLOOR) / GEAR_SCORE_RANGE);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function scoreOf(
  values: Record<FactorKey, number>,
  weights: Weights
): number {
  return AVAILABLE_FACTORS.reduce(
    (total, factor) => total + values[factor.key] * (weights[factor.key] ?? 0),
    0
  );
}

// Throws on unknown factor names or weights outside 0-10. Returns a clean copy with every factor set.
export function checkWeights(
  input: Record<string, unknown>
): Record<FactorKey, number> {
  rejectUnknownFactors(input);

  const weightOf = (key: FactorKey): number =>
    checkedWeight(input[key] ?? 0, key);

  return {
    waited: weightOf("waited"),
    role_need: weightOf("role_need"),
    attendance: weightOf("attendance"),
    gear: weightOf("gear"),
    logs: weightOf("logs"),
    prepared: weightOf("prepared"),
    crafted: weightOf("crafted"),
  };
}

function rejectUnknownFactors(input: Record<string, unknown>): void {
  const knownKeys = new Set<string>(FACTORS.map((factor) => factor.key));
  const unknownKey = Object.keys(input).find((key) => !knownKeys.has(key));

  if (unknownKey !== undefined) {
    throw ApiErrors.badRequest(`unknown factor: ${unknownKey}`);
  }
}

function checkedWeight(value: unknown, key: FactorKey): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 10
  ) {
    throw ApiErrors.badRequest(`weight for ${key} must be 0 to 10`);
  }

  return NO_DATA_YET.includes(key) ? 0 : value;
}
