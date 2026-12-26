/*
 * Where the smoke test points and which roles the server may hand out.
 * API_URL overrides the server; the default is the local dev API.
 */
export const ORIGIN = process.env.API_URL ?? "http://localhost:3000";

export const ROLES: readonly string[] = ["tank", "healer", "melee", "ranged"];
