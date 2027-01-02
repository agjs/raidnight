import { and, asc, eq } from "drizzle-orm";

import { INSERT_CHUNK_SIZE } from "./lead.constants";
import {
  type IDropRow,
  type IReserveRow,
  type IRosterWrite,
} from "./lead.types";
import { isRole, prioritiesOf } from "./lead.utils";
import {
  announceSpots,
  cameBefore,
  characterRows,
  factsFor,
  getSetting,
  raidDetail,
  raidNeeds,
  scoreFor,
  signupsFor,
  type IFacts,
  type ISignup,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst, requireValue } from "../../lib/collections/require";
import { storedRosterFrom } from "../../lib/explain/explain";
import { partyGroups } from "../../lib/groups/groups";
import { playingAs } from "../../lib/groups/groups.kit";
import { type IGroupCharacter } from "../../lib/groups/groups.types";
import { byId } from "../../lib/ids/ids";
import { gearRangeOf } from "../../lib/priorities/priorities";
import { nowMs } from "../../lib/time/now";
import { groupOf } from "../../lib/roles/roles";
import { type Group, type Role } from "../../lib/roles/roles.types";
import { planRoster } from "../../lib/roster/roster";
import { type IPlayerIn } from "../../lib/roster/roster.types";

// Facts are computed for every counted player, so a missing entry is a broken assumption.
function factsOf(
  facts: ReadonlyMap<string, IFacts>,
  characterId: string
): IFacts {
  return requireValue(facts.get(characterId), "player facts");
}

// How many players of each group are signed up: a group short of players gets the "role we are short on" factor.
function countByGroup(roles: readonly Role[]): Record<Group, number> {
  return {
    tank: roles.filter((role) => groupOf(role) === "tank").length,
    healer: roles.filter((role) => groupOf(role) === "healer").length,
    damage: roles.filter((role) => groupOf(role) === "damage").length,
  };
}

// Where each item drops, by item: the bosses' places in the order they are fought that night, from zero.
function bossIndexesByItem(
  drops: readonly IDropRow[],
  bosses: readonly { position: number }[]
): Map<number, number[]> {
  const indexes = new Map<number, number[]>();

  for (const drop of drops) {
    const index = bosses.findIndex((boss) => boss.position === drop.position);

    // a boss killed on an earlier night drops nothing
    if (index !== -1) {
      indexes.set(drop.itemId, [...(indexes.get(drop.itemId) ?? []), index]);
    }
  }

  return indexes;
}

// The bosses a player has reserved an item from, so the planner can keep them off those bosses.
function reservedBossesOf(
  characterId: string,
  reserves: readonly IReserveRow[],
  indexesByItem: ReadonlyMap<number, number[]>
): number[] {
  return reserves
    .filter((reserve) => reserve.characterId === characterId)
    .flatMap((reserve) => indexesByItem.get(reserve.itemId) ?? []);
}

// The first `waitSpots` players who waited longest, when each has waited at least one raid.
function longestWaitingPinned(
  counted: readonly ISignup[],
  benchedOf: (characterId: string) => number,
  waitSpots: number
): Set<string> {
  const byWait = [...counted].sort((first, second) => {
    const byBench =
      benchedOf(second.character.id) - benchedOf(first.character.id);

    return byBench !== 0
      ? byBench
      : byId(first.character.id, second.character.id);
  });

  return new Set(
    byWait
      .slice(0, waitSpots)
      .filter((signup) => benchedOf(signup.character.id) > 0)
      .map((signup) => signup.character.id)
  );
}

// The in-game party number of every player on one boss, from the planner's lineup.
function partyNumbersOf(
  lineup: Record<string, string>,
  characters: ReadonlyMap<string, IGroupCharacter>
): Map<string, number> {
  const playing = Object.entries(lineup).flatMap(([id, slot]) =>
    isRole(slot) ? [playingAs(id, slot, characters.get(id))] : []
  );
  const parties = new Map<string, number>();

  for (const group of partyGroups(playing)) {
    for (const memberId of group.members) {
      parties.set(memberId, group.number);
    }
  }

  return parties;
}

// Plan rows for every counted player on every boss, plus one decision record per player.
function rosterWriteFor(input: {
  raidId: string;
  bosses: readonly { id: number; position: number }[];
  counted: readonly ISignup[];
  result: ReturnType<typeof planRoster>;
  characters: ReadonlyMap<string, IGroupCharacter>;
  record: ReturnType<typeof storedRosterFrom>;
}): IRosterWrite {
  const planRowsForRun = input.bosses.flatMap((boss, index) => {
    const plan = requireFirst(
      input.result.bosses.filter((bossPlan) => bossPlan.index === index),
      "boss plan"
    );
    const parties = partyNumbersOf(plan.lineup, input.characters);

    return input.counted.map((signup) => ({
      raidId: input.raidId,
      bossId: boss.id,
      characterId: signup.character.id,
      role: plan.lineup[signup.character.id] ?? "out",
      partyNumber: parties.get(signup.character.id) ?? null,
      protected: false,
    }));
  });
  const decisionRows = input.counted.map((signup) => ({
    raidId: input.raidId,
    kind: "roster",
    subjectCharacterId: signup.character.id,
    record: { ...input.record },
  }));

  return { planRows: planRowsForRun, decisionRows };
}

// Inserts rows in chunks, in order, inside the caller's transaction.
async function insertInChunks<Row>(
  insert: (chunk: Row[]) => Promise<unknown>,
  rows: Row[]
): Promise<void> {
  for (let start = 0; start < rows.length; start += INSERT_CHUNK_SIZE) {
    await insert(rows.slice(start, start + INSERT_CHUNK_SIZE));
  }
}

// The players a leader left out of both teams: on standby, and sitting out every boss.
function asideRowsOf(
  raidId: string,
  bosses: readonly { id: number }[],
  aside: readonly ISignup[]
) {
  return {
    plan: bosses.flatMap((boss) =>
      aside.map((signup) => ({
        raidId,
        bossId: boss.id,
        characterId: signup.character.id,
        role: "out",
        partyNumber: null,
        protected: false,
      }))
    ),
    roster: aside.map((signup) => ({
      raidId,
      characterId: signup.character.id,
      benched: true,
      pinned: signup.pinned,
    })),
  };
}

// A raid nobody is counted into has no line-up: its plan and roster hold at most the players left out of it.
async function clearLineup(
  raidId: string,
  aside: ReturnType<typeof asideRowsOf>
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.planEntries)
      .where(eq(schema.planEntries.raidId, raidId));
    await tx
      .delete(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, raidId));

    if (aside.roster.length === 0) {
      return;
    }

    await insertInChunks(
      (chunk) => tx.insert(schema.planEntries).values(chunk),
      aside.plan
    );
    await tx.insert(schema.raidRoster).values(aside.roster);
  });
}

// Runs the roster planner for a raid and saves the plan, roster flags and the decision record.
export async function runRoster(
  raid: RaidRow,
  opts: { announce?: boolean } = {}
) {
  const { def, bosses } = await raidDetail(raid);
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const counted = signups.filter(
    (signup) => signup.counted && !signup.setAside
  );
  const aside = asideRowsOf(
    raid.id,
    bosses,
    signups.filter((signup) => signup.counted && signup.setAside)
  );

  if (counted.length === 0) {
    // nobody is counted in: there is no line-up to keep
    await clearLineup(raid.id, aside);

    return {
      inRaid: 0,
      benched: aside.roster.length,
      signedUp: aside.roster.length,
      bosses: bosses.length,
    };
  }

  const now = nowMs();
  const facts = await factsFor(raid.communityId, chars, now);
  const needs = raidNeeds(bosses);
  const { weights, minimums } = prioritiesOf(raid);
  const overflow = await getSetting<number>(
    raid.communityId,
    "overflowRatio",
    0.3
  );
  const waitSpots = minimums.longestWaitSpots;
  const countedByGroup = countByGroup(
    counted.map((signup) => signup.character.mainRole)
  );
  const short = (group: Group) => countedByGroup[group] < needs[group];
  const benchedOf = (characterId: string) =>
    factsOf(facts, characterId).benched;
  const before = await cameBefore(raid);
  // the places of a later night go to the players of the night before, so none is kept for the longest wait
  const waitPinned =
    before.size === 0
      ? longestWaitingPinned(counted, benchedOf, waitSpots)
      : new Set<string>();

  const reserves = await db()
    .select({
      characterId: schema.softReserves.characterId,
      itemId: schema.softReserves.itemId,
    })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raid.id));
  const drops = await db()
    .select({
      itemId: schema.bossDrops.itemId,
      position: schema.bosses.position,
    })
    .from(schema.bossDrops)
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(eq(schema.bosses.raidKey, raid.raidKey))
    .orderBy(asc(schema.bosses.position), asc(schema.bossDrops.itemId));
  const indexesByItem = bossIndexesByItem(drops, bosses);

  const gearRange = gearRangeOf(
    counted.map((signup) => factsOf(facts, signup.character.id))
  );

  const players: IPlayerIn[] = counted.map((signup) => {
    const character = signup.character;
    const playerFacts = factsOf(facts, character.id);
    const { score } = scoreFor(
      playerFacts,
      short(groupOf(character.mainRole)),
      weights,
      gearRange
    );

    return {
      id: character.id,
      name: character.firstName,
      main: character.mainRole,
      second: character.switchOk ? character.secondRole : null,
      canSwitch: character.switchOk,
      score,
      pinned:
        waitPinned.has(character.id) ||
        before.has(character.id) ||
        signup.pinned === "in"
          ? "in"
          : null,
      explicitProtect: null,
      reservedBosses: [
        ...new Set(reservedBossesOf(character.id, reserves, indexesByItem)),
      ],
    };
  });

  const result = planRoster({
    size: def.size,
    overflow,
    players,
    bosses: bosses.map((boss) => ({
      name: boss.name,
      needs: {
        tank: boss.needTanks,
        healer: boss.needHealers,
        damage: boss.needDamage,
      },
    })),
  });
  const characters = new Map(chars.map((char) => [char.id, char]));
  const record = storedRosterFrom({
    size: def.size,
    overflowPct: Math.round(overflow * 100),
    signed: counted.length,
    record: result.record,
    priorities: {
      weights,
      longestWaitSpots: waitSpots,
      longestWaitPinned: [...waitPinned],
      // a raid that continues no other has no such players, and its record says nothing of them
      ...(before.size === 0
        ? {}
        : {
            cameBefore: counted
              .map((signup) => signup.character.id)
              .filter((id) => before.has(id)),
          }),
    },
    factors: Object.fromEntries(
      counted.map((signup) => {
        const playerFacts = factsOf(facts, signup.character.id);

        return [
          signup.character.id,
          {
            benched: playerFacts.benched,
            attended: playerFacts.attended,
            of: playerFacts.of,
            roleShort: short(groupOf(signup.character.mainRole)),
          },
        ];
      })
    ),
    names: Object.fromEntries(chars.map((char) => [char.id, char.firstName])),
  });
  const write = rosterWriteFor({
    raidId: raid.id,
    bosses,
    counted,
    result,
    characters,
    record,
  });
  const benchedSet = new Set(result.benched);

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.planEntries)
      .where(eq(schema.planEntries.raidId, raid.id));
    await insertInChunks(
      (chunk) => tx.insert(schema.planEntries).values(chunk),
      [...write.planRows, ...aside.plan]
    );
    await tx
      .delete(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, raid.id));
    await tx.insert(schema.raidRoster).values([
      ...counted.map((signup) => ({
        raidId: raid.id,
        characterId: signup.character.id,
        benched: benchedSet.has(signup.character.id),
        pinned: signup.pinned,
      })),
      ...aside.roster,
    ]);
    // the record of the last run is the one that explains the line-up
    await tx
      .delete(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raid.id),
          eq(schema.decisions.kind, "roster")
        )
      );
    await tx.insert(schema.decisions).values(write.decisionRows);
  });

  if (opts.announce !== false) {
    await announceSpots(raid);
  }

  return {
    inRaid: result.inRaid.length,
    benched: result.benched.length + aside.roster.length,
    signedUp: counted.length + aside.roster.length,
    bosses: result.bosses.length,
  };
}
