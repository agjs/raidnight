import { requireFirst, requireValue } from "../../../lib/collections/require";
import {
  ROLE,
  type MembershipRole,
} from "../../../lib/membership/membership-roles.constants";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { SAMPLE_SLUG, LEADER_PRESET_SLUG, TZ } from "./dev-seed.constants";
import { type ISampleCast, type ISamplePerson } from "./dev-seed.context";
import {
  gearScoreFor,
  samplePlayFor,
  surnameFor,
  type ISamplePlay,
} from "./dev-seed.characters";
import { writeSampleProfessions } from "./dev-seed.professions";
import { NAMES } from "./dev-seed.sample-data";
import { type ISeedCalendar } from "./dev-seed.calendar";
import { writeUsualTimes } from "./dev-seed.usual-times";
import { nowMs } from "../../../lib/time/now";

const SAMPLE_COMMUNITY = {
  name: "The Late Shift",
  inviteCode: "sample-invite-code",
  about:
    "Raiders with jobs, kids and bedtimes. Two raids a week, nobody gets yelled at.",
  discordUrl: "https://discord.gg/example",
};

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
      })
      .returning({ id: schema.users.id }),
    "user"
  );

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
        faction: "Horde",
        class: play.classKey,
        mainRole: play.mainRole,
        secondRole: play.secondRole,
        switchOk: play.secondRole !== null,
        spec: play.spec,
        gearScore: gearScoreFor(index, name),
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

    await writeUsualTimes(tx, { name, index, userId }, calendar.now);

    people.set(name, {
      name,
      index,
      userId,
      characterId,
      classKey: play.classKey,
      mainRole: play.mainRole,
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
