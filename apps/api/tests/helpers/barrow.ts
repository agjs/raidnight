import { and, db, eq, schema } from "./db";
import { must } from "./must";
import { sampleCommunity } from "./sample";
import {
  characterRows,
  planRows,
  raidDetail,
  type ICharacterRow,
  type PlanRow,
  type RaidRow,
} from "../../src/api/raids";
import { type IActor } from "../../src/api/lineup";

/*
 * The sample community's confirmed Barrow Deeps raid, as the service tests read it: the raid, its bosses in
 * order, the community's characters and Vexa, who leads it.
 */
export interface IBarrow {
  raid: RaidRow;
  bossIds: number[];
  characters: ICharacterRow[];
  leader: IActor;
}

export async function loadBarrow(): Promise<IBarrow> {
  const community = must(await sampleCommunity(), "the sample community");
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, community.id),
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, "confirmed")
      )
    );
  const barrow = must(raid, "the confirmed Barrow Deeps raid");
  const { bosses } = await raidDetail(barrow);
  const [vexa] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, "Vexa"));
  const leader = must(vexa, "the leader Vexa");

  return {
    raid: barrow,
    bossIds: bosses.map((boss) => boss.id),
    characters: await characterRows(community.id),
    leader: { id: leader.id, name: leader.displayName },
  };
}

// The line-up the raid page shows on one boss (the leaders' moves applied), by character id.
export async function slotsOn(
  raidId: string,
  bossId: number
): Promise<Map<string, PlanRow["role"]>> {
  const rows = await planRows(raidId);

  return new Map(
    rows
      .filter((row) => row.bossId === bossId)
      .map((row) => [row.characterId, row.role])
  );
}
