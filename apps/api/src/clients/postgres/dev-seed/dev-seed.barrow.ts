import { asc, eq, inArray } from "drizzle-orm";
import { requireAt } from "../../../lib/collections/require";
import { usableBy } from "../../../lib/reserves/reserves";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { type ISampleCast, characterIdOf, classOf } from "./dev-seed.context";
import { bossesOf } from "./dev-seed.raids";
import { buildPlanRows, insertPlanRows } from "./dev-seed.plan-rows";
import { BARROW } from "./dev-seed.sample-data";
import { BARROW_PLAYERS } from "./dev-seed.upcoming";

// The bench player on the Barrow Deeps roster; the only one left out of the planned line-up.
const BENCHED_PLAYER = "Hollow";

// The sample's soft reserves: the first nine roster players reserve one usable item each, except Quill.
const RESERVING_PLAYERS = 9;

async function writeRoster(
  tx: ITransaction,
  raidId: string,
  cast: ISampleCast
): Promise<void> {
  await tx.insert(schema.raidRoster).values(
    BARROW_PLAYERS.map((name) => ({
      raidId,
      characterId: characterIdOf(cast, name),
      benched: name === BENCHED_PLAYER,
      pinned: null,
    }))
  );
}

async function writePlan(
  tx: ITransaction,
  raidId: string,
  cast: ISampleCast
): Promise<void> {
  const bosses = await bossesOf(tx, "barrow-deeps");
  const people = BARROW.map(([name, , plan, pin]) => ({
    name,
    plan,
    pin: pin ?? 0,
  }));

  await insertPlanRows(
    tx,
    buildPlanRows(raidId, bosses, people, (name) => characterIdOf(cast, name))
  );
}

/** Hollow asks for the fourth boss in place of Nyx. */
async function writeBossRequest(
  tx: ITransaction,
  raidId: string,
  cast: ISampleCast
): Promise<void> {
  const bosses = await bossesOf(tx, "barrow-deeps");

  await tx.insert(schema.bossRequests).values({
    raidId,
    bossId: requireAt(bosses, 3, "a Barrow boss").id,
    characterId: characterIdOf(cast, BENCHED_PLAYER),
    replacesCharacterId: characterIdOf(cast, "Nyx"),
    status: "open",
  });
}

async function writeReserves(
  tx: ITransaction,
  raidId: string,
  cast: ISampleCast
): Promise<void> {
  const bosses = await bossesOf(tx, "barrow-deeps");
  const items = await tx
    .select({
      id: schema.items.id,
      classes: schema.items.classes,
      onlyClasses: schema.items.onlyClasses,
      cls: schema.items.name,
    })
    .from(schema.items)
    .innerJoin(schema.bossDrops, eq(schema.bossDrops.itemId, schema.items.id))
    .where(
      inArray(
        schema.bossDrops.bossId,
        bosses.map((boss) => boss.id)
      )
    )
    .orderBy(asc(schema.bossDrops.bossId), asc(schema.bossDrops.itemId));
  const reserves = BARROW_PLAYERS.slice(0, RESERVING_PLAYERS)
    .map((name, position) => ({ name, position }))
    .filter(({ name }) => name !== "Quill")
    .flatMap(({ name, position }) => {
      const usable = items.filter((item) =>
        usableBy(item, classOf(cast, name))
      );

      return usable.length > 0
        ? [
            {
              raidId,
              characterId: characterIdOf(cast, name),
              itemId: requireAt(
                usable,
                (position * 3) % usable.length,
                "a usable item"
              ).id,
            },
          ]
        : [];
    });

  if (reserves.length > 0) {
    await tx.insert(schema.softReserves).values(reserves);
  }
}

/** The hand-written Barrow Deeps raid: its roster, per-boss plan, the bench request and the soft reserves. */
export async function writeBarrowRaid(
  tx: ITransaction,
  raidId: string,
  cast: ISampleCast
): Promise<void> {
  await writeRoster(tx, raidId, cast);
  await writePlan(tx, raidId, cast);
  await writeBossRequest(tx, raidId, cast);
  await writeReserves(tx, raidId, cast);
}
