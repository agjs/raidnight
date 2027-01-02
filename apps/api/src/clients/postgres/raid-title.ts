import { sql } from "drizzle-orm";
import * as schema from "./schema";

/*
 * What a planned raid is called: the raid's name, and the team when it was split in two. For any query that joins
 * `scheduled_raids` with `raids`.
 */
export const raidTitle = sql<string>`${schema.raids.name} || case
  when ${schema.scheduledRaids.splitFromId} is not null then ', Team B'
  when exists (
    select 1 from ${schema.scheduledRaids} as second_team
     where second_team.split_from_id = ${schema.scheduledRaids.id}
       and second_team.status <> 'cancelled'
  ) then ', Team A'
  else '' end`;
