import { sql } from "drizzle-orm";
import * as schema from "./schema";

/*
 * The name others see when a person acts ("Primal Fury changed your place", "held by Primal Fury"): their first
 * character, as players know each other by character. The account's name only until they have one. For any
 * query that reads from `users`.
 */
export const actingName = sql<string>`coalesce(
  (select ${schema.characters.firstName} || ' ' || ${schema.characters.surname}
     from ${schema.characters}
    where ${schema.characters.userId} = ${schema.users.id}
    order by ${schema.characters.createdAt}, ${schema.characters.id}
    limit 1),
  ${schema.users.displayName})`;
