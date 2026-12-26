import { and, asc, eq, inArray, like, ne } from "drizzle-orm";
import { DEV_USERS } from "./web.constants";
import { capitalise } from "./web.utils";
import { playerProfiles } from "../profile";
import { characterRows } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { isProduction } from "../../config/env";
import { ApiErrors } from "../../lib/errors";
import { type Member } from "../../middleware/viewer.types";

// The number of bosses each raid has, keyed by the raid's key.
async function bossCountsByRaid(): Promise<Map<string, number>> {
  const bossRows = await db()
    .select({ raidKey: schema.bosses.raidKey })
    .from(schema.bosses);
  const counts = new Map<string, number>();

  for (const boss of bossRows) {
    counts.set(boss.raidKey, (counts.get(boss.raidKey) ?? 0) + 1);
  }

  return counts;
}

async function raidsWithBossCounts() {
  const raids = await db()
    .select({
      key: schema.raids.key,
      name: schema.raids.name,
      size: schema.raids.size,
      guide: schema.raids.guide,
      requires: schema.raids.requires,
    })
    .from(schema.raids);
  const bosses = await bossCountsByRaid();

  return raids.map((raid) => ({
    key: raid.key,
    name: raid.name,
    size: raid.size,
    bosses: bosses.get(raid.key) ?? 0,
    guideUrl: raid.guide,
    requires: raid.requires,
  }));
}

async function specsOf() {
  const specs = await db()
    .select({
      cls: schema.statWeights.class,
      spec: schema.statWeights.spec,
      label: schema.statWeights.label,
    })
    .from(schema.statWeights);

  return specs.map((row) => ({
    id: `${row.cls}/${row.spec}`,
    cls: capitalise(row.cls),
    name: row.label.replace(/ Forever$/, ""),
  }));
}

// Every raid the community supports, with its bosses, and every spec with its name.
export async function catalogOf() {
  return {
    raids: await raidsWithBossCounts(),
    specs: await specsOf(),
  };
}

// The community's players as members see each other: character, the name they go by, professions, Armory link.
export async function playersOf(viewer: Member) {
  return playerProfiles(viewer.communityId);
}

// The raids the community has scheduled, soonest first. Cancelled ones are left out.
export async function scheduledRaidsOf(viewer: Member) {
  const rows = await db()
    .select({
      id: schema.scheduledRaids.id,
      key: schema.scheduledRaids.raidKey,
      status: schema.scheduledRaids.status,
      startsAt: schema.scheduledRaids.startsAt,
    })
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, viewer.communityId),
        ne(schema.scheduledRaids.status, "cancelled")
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt));

  return rows.map((row) => ({
    raidId: row.id,
    key: row.key,
    status: row.status,
    startsAt: row.startsAt.toISOString(),
  }));
}

function averageOf(values: number[]): number {
  const total = values.reduce((sum, value) => sum + value, 0);

  return values.length === 0 ? 0 : total / values.length;
}

// Average gear score of the other players of the viewer's own role.
export async function rangedAverageOf(viewer: Member) {
  // compared with players of the viewer's own role: a tank is not measured against ranged damage
  const characters = await characterRows(viewer.communityId);
  const mine = characters.find((character) => character.userId === viewer.id);
  const role = mine?.mainRole ?? "ranged";
  // the other players of that role: an average that includes yourself says nothing when you are the only one
  const gearScores = characters
    .filter(
      (character) =>
        character.mainRole === role &&
        character.id !== mine?.id &&
        character.gearScore !== null
    )
    .flatMap((character) =>
      character.gearScore === null ? [] : [character.gearScore]
    );

  return { average: averageOf(gearScores), role };
}

/** Keeps the first row of each user, in the order the rows came. */
function firstRowPerUser<T extends { id: string }>(rows: T[]): T[] {
  const firsts = new Map<string, T>();

  for (const row of rows) {
    if (!firsts.has(row.id)) {
      firsts.set(row.id, row);
    }
  }

  return [...firsts.values()];
}

// The sample users from the development seed, with the role they have in the sample community.
export async function devUsersOf() {
  if (isProduction) {
    throw ApiErrors.notFound("not found");
  }

  const rows = await db()
    .select({
      id: schema.users.id,
      displayName: schema.users.displayName,
      role: schema.memberships.role,
    })
    .from(schema.users)
    .innerJoin(
      schema.memberships,
      eq(schema.memberships.userId, schema.users.id)
    )
    .where(
      and(
        inArray(schema.users.displayName, DEV_USERS),
        like(schema.users.discordId, "dev-%")
      )
    )
    .orderBy(asc(schema.users.id));

  return firstRowPerUser(rows);
}
