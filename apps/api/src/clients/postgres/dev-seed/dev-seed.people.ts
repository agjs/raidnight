import { requireFirst, requireValue } from "../../../lib/collections/require";
import {
  ROLE,
  type MembershipRole,
} from "../../../lib/membership/membership-roles.constants";
import { type IWanted } from "../../../lib/recruiting/recruiting.types";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { SAMPLE_SLUG, LEADER_PRESET_SLUG, TZ } from "./dev-seed.constants";
import { type ISampleCast, type ISamplePerson } from "./dev-seed.context";
import {
  samplePlayFor,
  surnameFor,
  type ISamplePlay,
} from "./dev-seed.characters";
import { writeSampleProfessions } from "./dev-seed.professions";
import { writeSampleRaidEntry } from "./dev-seed.raid-entry";
import { NAMES } from "./dev-seed.sample-data";
import { type ISeedCalendar } from "./dev-seed.calendar";
import { writeUsualTimes } from "./dev-seed.usual-times";
import { JOIN_FAILURE } from "../../../lib/reach/reach.constants";
import { type JoinFailure } from "../../../lib/reach/reach.types";
import { nowMs } from "../../../lib/time/now";
import { DAY_MS } from "../../../lib/time/time.constants";

const SAMPLE_FACTION = "Horde";

const SAMPLE_RECRUITING: readonly IWanted[] = [
  { cls: "Warrior", group: "tank", level: "welcome" },
  { cls: "Paladin", group: "healer", level: "wanted" },
  { cls: "Priest", group: "healer", level: "wanted" },
  { cls: "Druid", group: "tank", level: "wanted" },
  { cls: "Mage", group: "damage", level: "welcome" },
  { cls: "Warlock", group: "damage", level: "welcome" },
];

const SAMPLE_COMMUNITY = {
  name: "The Late Shift",
  inviteCode: "sample-invite-code",
  about:
    "Raiders with jobs, kids and bedtimes. Two raids a week, nobody gets yelled at.",
  discordUrl: "https://discord.gg/example",
};

/*
 * Who the bot can reach. Everyone is in the home Discord server but these five, each with the reason the last try
 * to add them failed (null: never tried); they count as unreachable only on a server that has a home server
 * (DISCORD_HOME_GUILD_ID). One more is in it, and Discord refused the latest message to them: unreachable anywhere.
 */
const NOT_IN_HOME_SERVER = new Map<string, JoinFailure | null>([
  ["Wren", null],
  ["Garrick", null],
  ["Isolde", JOIN_FAILURE.down],
  ["Tamsin", JOIN_FAILURE.declined],
  ["Bode", JOIN_FAILURE.serverLimit],
]);

const REFUSED_BY_DISCORD = "Fenwick";

// Discord's "Cannot send messages to this user".
const CANNOT_MESSAGE_CODE = 50_007;

/** Who the sample people are in the community: the admin, the leader, one helper, the rest members. */
export function membershipRoleOf(index: number): MembershipRole {
  if (index === 0) {
    return ROLE.admin;
  }

  if (index === 5) {
    return ROLE.leader;
  }

  if (index === 2) {
    return ROLE.helper;
  }

  return ROLE.member;
}

async function insertUser(
  tx: ITransaction,
  name: string,
  index: number
): Promise<string> {
  const user = requireFirst(
    await tx
      .insert(schema.users)
      .values({
        discordId: `dev-${index + 1}`,
        displayName: name,
        timeZone: TZ,
        homeServerJoinedAt: NOT_IN_HOME_SERVER.has(name)
          ? null
          : new Date(nowMs() - DAY_MS),
        homeServerError: NOT_IN_HOME_SERVER.get(name) ?? null,
      })
      .returning({ id: schema.users.id }),
    "user"
  );

  if (name === REFUSED_BY_DISCORD) {
    await tx.insert(schema.outbox).values({
      userId: user.id,
      kind: "weekly-check",
      text: "Sample: a message Discord refused.",
      failedAt: new Date(nowMs()),
      lastError: "POST /channels/dm/messages failed with 403",
      discordErrorCode: CANNOT_MESSAGE_CODE,
    });
  }

  return user.id;
}

async function insertCommunity(
  tx: ITransaction,
  createdByUserId: string
): Promise<string> {
  const community = requireFirst(
    await tx
      .insert(schema.communities)
      .values({
        slug: SAMPLE_SLUG,
        ...SAMPLE_COMMUNITY,
        createdByUserId,
        listed: true,
        publicApprovedAt: new Date(nowMs()),
        recruiting: [...SAMPLE_RECRUITING],
        contactUserId: createdByUserId,
      })
      .returning({ id: schema.communities.id }),
    "made"
  );

  return community.id;
}

async function insertCharacter(
  tx: ITransaction,
  userId: string,
  name: string,
  index: number
): Promise<{ characterId: string; play: ISamplePlay }> {
  const play = samplePlayFor(index, name);
  const character = requireFirst(
    await tx
      .insert(schema.characters)
      .values({
        userId,
        firstName: name,
        surname: surnameFor(index),
        region: "EU",
        faction: SAMPLE_FACTION,
        class: play.classKey,
        mainRole: play.mainRole,
        secondRole: play.secondRole,
        switchOk: play.secondRole !== null,
        spec: play.spec,
      })
      .returning({ id: schema.characters.id }),
    "ch"
  );

  return { characterId: character.id, play };
}

async function insertMembership(
  tx: ITransaction,
  communityId: string,
  userId: string,
  characterId: string,
  index: number
): Promise<void> {
  await tx.insert(schema.memberships).values({
    communityId,
    userId,
    role: membershipRoleOf(index),
    characterId,
    defaultPresetSlug: index === 5 ? LEADER_PRESET_SLUG : null,
  });
}

/**
 * The sample community and its people: a user, a character and a membership each, with professions, recipes
 * and usual times. The first person creates the community.
 */
export async function createSamplePeople(
  tx: ITransaction,
  calendar: ISeedCalendar
): Promise<ISampleCast> {
  const people = new Map<string, ISamplePerson>();
  let communityId: string | undefined;

  for (const [index, name] of NAMES.entries()) {
    const userId = await insertUser(tx, name, index);

    if (index === 0) {
      communityId = await insertCommunity(tx, userId);
    }

    const sampleCommunityId = requireValue(communityId, "the sample community");
    const { characterId, play } = await insertCharacter(
      tx,
      userId,
      name,
      index
    );

    await insertMembership(tx, sampleCommunityId, userId, characterId, index);

    // a seventh of the sample players have no professions on record
    if (index % 7 !== 6) {
      await writeSampleProfessions(tx, characterId, index);
    }

    await writeSampleRaidEntry(
      tx,
      { characterId, faction: SAMPLE_FACTION },
      index
    );
    await writeUsualTimes(tx, { name, index, userId }, calendar.now);

    people.set(name, {
      name,
      index,
      userId,
      characterId,
      classKey: play.classKey,
      mainRole: play.mainRole,
      spec: play.spec,
    });
  }

  return {
    communityId: requireValue(communityId, "the sample community"),
    calendar,
    people,
  };
}

/** The leader's own priority preset, kept by the sample community. */
export async function writeLeaderPreset(
  tx: ITransaction,
  communityId: string,
  ownerUserId: string
): Promise<void> {
  await tx.insert(schema.priorityPresets).values({
    slug: LEADER_PRESET_SLUG,
    name: "Regulars first",
    about: "Attendance and role need count most; waiting counts a little.",
    ownerUserId,
    communityId,
    weights: {
      waited: 2,
      role_need: 6,
      attendance: 8,
      gear: 2,
      logs: 0,
      prepared: 2,
      crafted: 0,
    },
    minimums: { gearMin: null, noShowsAllowed: 1, longestWaitSpots: 2 },
  });
}
