import { and, asc, eq, gte, inArray, isNull, lt } from "drizzle-orm";
import { signupsFor } from "./raids-detail.service";
import type { ICharacterRow, RaidRow } from "./raids-detail.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { signedSentence } from "../../lib/roster/roster";
import { isFreeFor } from "../../lib/standing/standing";
import { type IOverride } from "../../lib/standing/standing.types";
import { HOUR_MS } from "../../lib/time/time.constants";
import { slotKey } from "../../lib/time/time";

/*
 * The characters that play in one community: each member's chosen character, removed members left out.
 * corePin is the leader's pin on that member in this community.
 */
export async function characterRows(
  communityId: string,
  only?: string[]
): Promise<ICharacterRow[]> {
  if (only?.length === 0) {
    return [];
  }

  return db()
    .select({
      id: schema.characters.id,
      userId: schema.characters.userId,
      userName: schema.users.displayName,
      timeZone: schema.users.timeZone,
      firstName: schema.characters.firstName,
      surname: schema.characters.surname,
      region: schema.characters.region,
      faction: schema.characters.faction,
      cls: schema.characters.class,
      mainRole: schema.characters.mainRole,
      secondRole: schema.characters.secondRole,
      switchOk: schema.characters.switchOk,
      spec: schema.characters.spec,
      secondSpec: schema.characters.secondSpec,
      gearScore: schema.characters.gearScore,
      talents: schema.characters.talents,
      corePin: schema.memberships.corePin,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.memberships.characterId)
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt),
        ...(only ? [inArray(schema.characters.id, only)] : [])
      )
    )
    .orderBy(asc(schema.characters.id));
}

// Usual quarters of an hour and this week's overrides, per user, for a time window.
export async function availability(
  userIds: string[],
  from: number,
  to: number
) {
  const out = new Map<string, { usual: Set<string>; overrides: IOverride[] }>();

  for (const id of userIds) {
    out.set(id, { usual: new Set(), overrides: [] });
  }

  if (userIds.length === 0) {
    return out;
  }

  const slots = await db()
    .select()
    .from(schema.usualQuarters)
    .where(inArray(schema.usualQuarters.userId, userIds));

  for (const row of slots) {
    out.get(row.userId)?.usual.add(slotKey(row.weekday, row.quarter));
  }

  const overrides = await db()
    .select()
    .from(schema.availabilityOverrides)
    .where(
      and(
        inArray(schema.availabilityOverrides.userId, userIds),
        lt(schema.availabilityOverrides.startsAt, new Date(to)),
        gte(schema.availabilityOverrides.endsAt, new Date(from))
      )
    );

  for (const otherId of overrides) {
    out.get(otherId.userId)?.overrides.push({
      start: otherId.startsAt.getTime(),
      end: otherId.endsAt.getTime(),
      available: otherId.available,
    });
  }

  return out;
}

export async function freeFor(
  userIds: string[],
  span: { start: number; end: number }
): Promise<Map<string, boolean>> {
  const av = await availability(userIds, span.start, span.end);

  return new Map(
    [...av].map(
      ([id, answer]) =>
        [id, isFreeFor(span, answer.usual, answer.overrides)] as const
    )
  );
}

/*
 * People who already have a spot in a confirmed raid of another community that overlaps this one. The other
 * leader only ever sees "not free": which community and which raid is not shown.
 */
export async function busyElsewhere(
  raid: RaidRow,
  span: { start: number; end: number }
): Promise<Set<string>> {
  const others = await db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      lengthHours: schema.scheduledRaids.lengthHours,
    })
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.status, "confirmed"),
        lt(schema.scheduledRaids.startsAt, new Date(span.end)),
        gte(schema.scheduledRaids.startsAt, new Date(span.start - 12 * HOUR_MS))
      )
    );
  const overlapping = others.filter(
    (otherId) =>
      otherId.id !== raid.id &&
      otherId.startsAt.getTime() + otherId.lengthHours * HOUR_MS > span.start
  );

  if (overlapping.length === 0) {
    return new Set();
  }

  const ownRows = await db()
    .select({ id: schema.scheduledRaids.id })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.communityId, raid.communityId));
  const own = new Set(ownRows.map((entryRow) => entryRow.id));
  const foreign = overlapping
    .filter((otherId) => !own.has(otherId.id))
    .map((otherId) => otherId.id);

  if (foreign.length === 0) {
    return new Set();
  }

  const rows = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        inArray(schema.raidRoster.raidId, foreign),
        eq(schema.raidRoster.benched, false)
      )
    );

  return new Set(rows.map((entryRow) => entryRow.userId));
}

/*
 * How full a raid is, for the site and the bot: counted-in players before a roster, the roster's
 * playing and benched players after one. `summary` is the sentence every surface shows.
 */
export async function fillOf(
  raid: RaidRow,
  chars: ICharacterRow[],
  size: number
) {
  const signups = await signupsFor(raid, chars);
  const counted = signups.filter((entry) => entry.counted).length;
  const roster = await db()
    .select({ benched: schema.raidRoster.benched })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));
  const benched = roster.filter((entryRow) => entryRow.benched).length;
  const playing = roster.length > 0 ? roster.length - benched : null;
  const signed = roster.length > 0 ? roster.length : counted;

  return {
    signed,
    playing,
    benched,
    summary: signedSentence({ size, signed, playing, benched }),
  };
}
