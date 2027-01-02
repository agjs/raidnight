import { and, asc, eq, inArray } from "drizzle-orm";
import { busyElsewhere, freeFor } from "./raids-availability.service";
import { pinOf } from "./raids-detail.utils";
import { slotOf } from "./raids-roles.utils";
import { titleOf } from "./raids-teams.service";
import type {
  ICharacterRow,
  ISignup,
  LineupPinRow,
  PlanRow,
  RaidRow,
} from "./raids-detail.types";
import { actingName } from "../../clients/postgres/acting-name";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { type IGroupCharacter } from "../../lib/groups/groups.types";
import { partiesOf, withPins } from "../../lib/lineup-edit/lineup-edit";
import {
  type Lineup,
  type Slot,
} from "../../lib/lineup-edit/lineup-edit.types";
import { countedIn } from "../../lib/standing/standing";
import { HOUR_MS } from "../../lib/time/time.constants";

/*
 * A raid by id. Routes pass the caller, so a raid of another community is "no such raid" to them;
 * jobs and the bot, which act for the system, pass nothing.
 */
export async function raidById(
  id: string,
  caller?: { communityId: string | null } | null
): Promise<RaidRow> {
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, id));

  if (!row || isOtherCommunity(row, caller)) {
    throw ApiErrors.notFound("no such raid");
  }

  return row;
}

function isOtherCommunity(
  raid: RaidRow,
  caller: { communityId: string | null } | null | undefined
): boolean {
  return caller !== undefined && raid.communityId !== caller?.communityId;
}

export async function raidDetail(raid: RaidRow) {
  const def = requireFirst(
    await db()
      .select()
      .from(schema.raids)
      .where(eq(schema.raids.key, raid.raidKey)),
    `the raid ${raid.raidKey}`
  );
  const allBosses = await db()
    .select()
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raid.raidKey))
    .orderBy(asc(schema.bosses.position));
  const [leader] = await db()
    .select({ name: actingName })
    .from(schema.users)
    .where(eq(schema.users.id, raid.leaderUserId));

  return {
    // one of two teams is called by its team too, wherever the raid is named
    def: { ...def, name: await titleOf(raid, def.name) },
    // the bosses to fight that night: one killed on an earlier night is not among them
    bosses: allBosses.filter(
      (boss) => !raid.bossesDown.includes(boss.position)
    ),
    allBosses,
    leaderName: leader?.name ?? "",
  };
}

// Where every character stands for a raid: the answer, the forecast from usual hours, and whether they are signed up.
export async function signupsFor(
  raid: RaidRow,
  chars: ICharacterRow[]
): Promise<ISignup[]> {
  const end = raid.startsAt.getTime() + raid.lengthHours * HOUR_MS;
  const span = { start: raid.startsAt.getTime(), end };
  const free = await freeFor(
    [...new Set(chars.map((char) => char.userId))],
    span
  );
  const answers = await db()
    .select()
    .from(schema.raidAnswers)
    .where(eq(schema.raidAnswers.raidId, raid.id));
  const byUser = new Map(answers.map((answer) => [answer.userId, answer]));
  const pins = await db()
    .select()
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));
  const pinBy = new Map(pins.map((pick) => [pick.characterId, pick]));
  const elsewhere = await busyElsewhere(raid, span);

  return chars.map((character) => {
    const answerRow = byUser.get(character.userId);
    const answer =
      answerRow && answerRow.characterId === character.id
        ? answerRow.answer
        : null;
    // a spot in a confirmed raid of another community at the same time means not free here
    const isFree =
      (free.get(character.userId) ?? false) && !elsewhere.has(character.userId);
    const pin = pinOf(pinBy.get(character.id)?.pinned);
    // a leader's pin orders the players who said yes; it never signs up someone who has not
    const counted = pin !== "out" && countedIn(answer);

    return {
      character,
      answer,
      answerLate: Boolean(answerRow?.lateCancel),
      tentative: answer === "in" && Boolean(answerRow?.tentative),
      setAside: answer === "in" && Boolean(answerRow?.setAside),
      free: isFree,
      pinned: pin,
      counted,
    };
  });
}

/** The characters whose yes for a raid is tentative. */
export async function tentativeIn(raidId: string): Promise<string[]> {
  const rows = await db()
    .select({ characterId: schema.raidAnswers.characterId })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.answer, "in"),
        eq(schema.raidAnswers.tentative, true)
      )
    );

  return rows.map((row) => row.characterId);
}

/** The characters a leader put on standby for a raid: signed up, and kept out of every boss until brought back. */
export async function asideIn(raidId: string): Promise<string[]> {
  const rows = await db()
    .select({ characterId: schema.raidAnswers.characterId })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.answer, "in"),
        eq(schema.raidAnswers.setAside, true)
      )
    );

  return rows.map((row) => row.characterId);
}

function pinsByBoss(pins: LineupPinRow[]): Map<number, LineupPinRow[]> {
  const byBoss = new Map<number, LineupPinRow[]>();

  for (const pin of pins) {
    byBoss.set(pin.bossId, [...(byBoss.get(pin.bossId) ?? []), pin]);
  }

  return byBoss;
}

/*
 * What the in-game groups are built from, per character: class, specs and talents. Read for every character of a
 * plan, a player who has left the community included, so that the groups are the same wherever they are shown.
 */
export async function groupCharactersOf(
  characterIds: string[]
): Promise<Map<string, IGroupCharacter>> {
  if (characterIds.length === 0) {
    return new Map();
  }

  const rows = await db()
    .select({
      id: schema.characters.id,
      cls: schema.characters.class,
      mainRole: schema.characters.mainRole,
      spec: schema.characters.spec,
      secondRole: schema.characters.secondRole,
      secondSpec: schema.characters.secondSpec,
      talents: schema.characters.talents,
    })
    .from(schema.characters)
    .where(inArray(schema.characters.id, characterIds));

  return new Map(rows.map((row) => [row.id, row]));
}

// The party each character sits in once the leaders' pins are laid over the planner's line-up.
function partyNumbersOf(
  auto: Lineup,
  pinMap: Map<string, { role: Slot; party: number | null }>,
  characters: Map<string, IGroupCharacter>
): { lineup: Lineup; parties: Map<string, number> } {
  const state = withPins(auto, pinMap, characters);
  const parties = new Map(
    partiesOf(state).flatMap((group) =>
      group.members.map((id) => [id, group.number] as const)
    )
  );

  return { lineup: state.lineup, parties };
}

function planRowsOfBoss(
  bossRows: (typeof schema.planEntries.$inferSelect)[],
  bossPins: LineupPinRow[],
  characters: Map<string, IGroupCharacter>
): PlanRow[] {
  const auto: Lineup = Object.fromEntries(
    bossRows.map((row) => [row.characterId, slotOf(row.role)] as const)
  );
  const pinMap = new Map(
    bossPins.map((pin) => [
      pin.characterId,
      { role: slotOf(pin.role), party: pin.partyNumber },
    ])
  );
  const { lineup, parties } = partyNumbersOf(auto, pinMap, characters);

  return bossRows.map((row) => ({
    ...row,
    role: lineup[row.characterId] ?? slotOf(row.role),
    partyNumber: parties.get(row.characterId) ?? null,
    pinned: pinMap.has(row.characterId),
    pinnedParty: pinMap.get(row.characterId)?.party ?? null,
  }));
}

/*
 * The line-up the raid shows: the planner's plan with the leaders' pins laid over it. Parties are worked
 * out again from the line-up, so a pinned player moves the others the way the planner would.
 */
export async function planRows(raidId: string): Promise<PlanRow[]> {
  const rows = await db()
    .select()
    .from(schema.planEntries)
    .where(eq(schema.planEntries.raidId, raidId));
  const pins = await db()
    .select()
    .from(schema.lineupPins)
    .where(eq(schema.lineupPins.raidId, raidId));
  const byBoss = pinsByBoss(pins);
  const characters = await groupCharactersOf([
    ...new Set(rows.map((entryRow) => entryRow.characterId)),
  ]);
  const bossIds = [...new Set(rows.map((entryRow) => entryRow.bossId))];

  return bossIds.flatMap((bossId) =>
    planRowsOfBoss(
      rows.filter((entryRow) => entryRow.bossId === bossId),
      byBoss.get(bossId) ?? [],
      characters
    )
  );
}

// Presets: the built-in ones plus the leader's own.
export async function presetsFor(communityId: string, userId: string | null) {
  const rows = await db()
    .select()
    .from(schema.priorityPresets)
    .orderBy(asc(schema.priorityPresets.name));

  return rows.filter(
    (pick) =>
      pick.ownerUserId === null ||
      (pick.ownerUserId === userId && pick.communityId === communityId)
  );
}
