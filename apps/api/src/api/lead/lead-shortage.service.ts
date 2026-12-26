import { and, eq, isNull } from "drizzle-orm";

import { DECIDE_HOURS, DEADLINE_GRACE_MS } from "./lead-shortage.constants";
import { clock } from "./lead-shortage.utils";
import { isRole } from "./lead.utils";
import { leadersOf } from "../communities";
import { planRows, raidDetail, type RaidRow, cancelRaid } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { groupOf } from "../../lib/roles/roles";
import { type Group } from "../../lib/roles/roles.types";
import { shortageOf } from "../../lib/shortage/shortage";
import { type IShortage } from "../../lib/shortage/shortage.types";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";
import { enqueue } from "../../queues/runner";

// How many seated players of each group a boss has. Plan entries keep their role as text, so only real roles count.
function countGroups(roles: readonly string[]): Record<Group, number> {
  const seated = roles.filter(isRole);

  return {
    tank: seated.filter((role) => groupOf(role) === "tank").length,
    healer: seated.filter((role) => groupOf(role) === "healer").length,
    damage: seated.filter((role) => groupOf(role) === "damage").length,
  };
}

export async function shortageFor(raid: RaidRow): Promise<IShortage> {
  const { def, bosses } = await raidDetail(raid);
  const rows = await planRows(raid.id);
  const roster = await db()
    .select({ benched: schema.raidRoster.benched })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));
  const playing = bosses.map((boss) =>
    countGroups(
      rows.filter((row) => row.bossId === boss.id).map((row) => row.role)
    )
  );

  return shortageOf(
    def.size,
    bosses.map((boss) => ({
      name: boss.name,
      needs: {
        tank: boss.needTanks,
        healer: boss.needHealers,
        damage: boss.needDamage,
      },
    })),
    playing,
    roster.filter((entry) => !entry.benched).length
  );
}

/** After a line-up settles: when it is critically short, the leaders are asked to decide and a deadline is set. */
export async function escalateIfShort(
  raid: RaidRow,
  now: number = nowMs()
): Promise<IShortage> {
  const shortage = await shortageFor(raid);

  if (shortage.level !== "critical") {
    return shortage;
  }

  const deadline = new Date(
    Math.min(now + DECIDE_HOURS * HOUR_MS, raid.startsAt.getTime())
  );

  await db()
    .update(schema.scheduledRaids)
    .set({ shortDeadline: deadline, shortChoice: null })
    .where(eq(schema.scheduledRaids.id, raid.id));
  const { def } = await raidDetail(raid);
  const leaders = await leadersOf(raid.communityId);
  const users = await db()
    .select({ id: schema.users.id, tz: schema.users.timeZone })
    .from(schema.users);
  const zones = new Map(users.map((user) => [user.id, user.tz]));

  await queueMessages(
    leaders.map((leader) => ({
      userId: leader.id,
      kind: "raid-short",
      raidId: raid.id,
      text: `${def.name} is short: ${shortage.summary}. Go ahead anyway or call it off by ${clock(deadline, zones.get(leader.id) ?? "UTC")}. With no choice the players are released.`,
    }))
  );
  await enqueue("short-deadline", { raidId: raid.id }, deadline);

  return shortage;
}

/** A leader chooses to run the raid short: the deadline no longer releases anyone. */
export async function proceedShort(raid: RaidRow): Promise<void> {
  if (raid.status !== "confirmed" || raid.settledAt === null) {
    throw ApiErrors.conflict("this raid is not waiting for that choice");
  }

  await db()
    .update(schema.scheduledRaids)
    .set({ shortChoice: "proceed" })
    .where(eq(schema.scheduledRaids.id, raid.id));
}

/** At the deadline: a raid still critically short, with no leader's choice, is called off and its players released. */
export async function shortDeadline(
  raidId: string,
  now: number = nowMs()
): Promise<"released" | "kept"> {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.id, raidId),
        isNull(schema.scheduledRaids.shortChoice)
      )
    );

  if (
    raid?.status !== "confirmed" ||
    raid.shortDeadline === null ||
    raid.shortDeadline.getTime() > now + DEADLINE_GRACE_MS
  ) {
    return "kept";
  }

  if (raid.startsAt.getTime() <= now) {
    return "kept";
  }

  const shortage = await shortageFor(raid);

  if (shortage.level !== "critical") {
    await db()
      .update(schema.scheduledRaids)
      .set({ shortDeadline: null })
      .where(eq(schema.scheduledRaids.id, raid.id));

    return "kept";
  }

  await cancelRaid(
    raid,
    { id: raid.leaderUserId, displayName: "Raid Night" },
    now,
    `too few players signed up (${shortage.summary}) and no leader chose to go ahead`
  );

  return "released";
}
