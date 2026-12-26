import { validateEnv } from "./validate";

export type { IEnv } from "./schema";
export { databaseName } from "./database-name";

const validated = validateEnv();

/** Frozen runtime configuration, validated once at startup. Read-only; anything mutable belongs in a service. */
export const env = Object.freeze({
  ...validated,
  isProduction: validated.NODE_ENV === "production",
});

export const isProduction = env.isProduction;
