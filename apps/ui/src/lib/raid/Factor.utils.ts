import { FACTOR_KEYS } from "@/lib/raid/Factor.constants";
import { FACTOR_FROM_SERVER, FACTOR_TO_SERVER } from "@/lib/raid/Factor.tables";
import type { FactorKey, IFactor, Weights } from "@/lib/raid/Raid.types";

export function factorKeyOf(serverKey: string): FactorKey {
  const key = FACTOR_FROM_SERVER[serverKey];

  if (key === undefined) {
    throw new Error(`unknown factor ${serverKey}`);
  }

  return key;
}

export function weightsFromServer(
  values: Record<string, number | undefined>
): Weights {
  return {
    waited: values[FACTOR_TO_SERVER.waited] ?? 0,
    role: values[FACTOR_TO_SERVER.role] ?? 0,
    attendance: values[FACTOR_TO_SERVER.attendance] ?? 0,
    gear: values[FACTOR_TO_SERVER.gear] ?? 0,
    logs: values[FACTOR_TO_SERVER.logs] ?? 0,
    prepared: values[FACTOR_TO_SERVER.prepared] ?? 0,
    crafted: values[FACTOR_TO_SERVER.crafted] ?? 0
  };
}

export function weightsToServer(weights: Weights): Record<string, number> {
  return Object.fromEntries(
    FACTOR_KEYS.map((key) => [FACTOR_TO_SERVER[key], weights[key]] as const)
  );
}

export function factorsFromServer(
  factors: { key: string; label: string; about: string }[]
): IFactor[] {
  return factors.map((f) => ({
    key: factorKeyOf(f.key),
    label: f.label,
    about: f.about
  }));
}

export function factorValuesFromServer(
  values: Record<string, number>
): Record<FactorKey, number> {
  return {
    waited: values[FACTOR_TO_SERVER.waited] ?? 0,
    role: values[FACTOR_TO_SERVER.role] ?? 0,
    attendance: values[FACTOR_TO_SERVER.attendance] ?? 0,
    gear: values[FACTOR_TO_SERVER.gear] ?? 0,
    logs: values[FACTOR_TO_SERVER.logs] ?? 0,
    prepared: values[FACTOR_TO_SERVER.prepared] ?? 0,
    crafted: values[FACTOR_TO_SERVER.crafted] ?? 0
  };
}
