import { eq } from "drizzle-orm";

import { isRole } from "./lead.utils";
import { leadersOf } from "../communities";
import { planRows, raidDetail, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { groupOf } from "../../lib/roles/roles";
import { type Group } from "../../lib/roles/roles.types";
import { shortageOf } from "../../lib/shortage/shortage";
import { type IShortage } from "../../lib/shortage/shortage.types";
import { queueMessages } from "../../queues/notify";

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

/** The leaders' notice for a line-up that settled critically short. Nothing follows from it by itself. */
export function shortNotice(raidName: string, summary: string): string {
  return `${raidName} is short: ${summary}. It stays on unless a leader cancels it.`;
}

/*
 * After a line-up settles: when it is critically short the leaders are told, and that is all. A raid is never
 * cancelled for being short: it stays as it is until a leader cancels it or it runs.
 */
export async function tellLeadersIfShort(raid: RaidRow): Promise<IShortage> {
  const shortage = await shortageFor(raid);

  if (shortage.level !== "critical") {
    return shortage;
  }

  const { def } = await raidDetail(raid);
  const leaders = await leadersOf(raid.communityId);

  await queueMessages(
    leaders.map((leader) => ({
      userId: leader.id,
      kind: "raid-short",
      raidId: raid.id,
      text: shortNotice(def.name, shortage.summary),
    }))
  );

  return shortage;
}
