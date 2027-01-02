import { eq } from "drizzle-orm";
import {
  contactOf,
  leaderCharacterOf,
  upcomingRaidsOf,
} from "./communities-page.service";
import { communityById } from "./communities.service";
import { type CommunityRow, type IRecruitingInput } from "./communities.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import {
  recruitingChoices,
  recruitingOf,
} from "../../lib/recruiting/recruiting";
import { GROUPS } from "../../lib/roles/roles.constants";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

/** The open places of all raids to come, added up role by role. */
async function neededSoon(communityId: string, now: number) {
  const raids = await upcomingRaidsOf(communityId, now);
  const open = raids.flatMap((raid) => raid.needed);

  return GROUPS.map((group) => ({
    group,
    short: open
      .filter((place) => place.group === group)
      .reduce((sum, place) => sum + place.short, 0),
  })).filter((place) => place.short > 0);
}

/** What the community looks for, with what a leader needs to choose it. */
export async function recruitingFor(leader: Member, now = nowMs()) {
  const community = await communityById(leader.communityId);

  return {
    recruiting: community.recruiting,
    choices: recruitingChoices(),
    needed: await neededSoon(community.id, now),
    contact: await contactOf(community),
    you: await leaderCharacterOf(community.id, leader.id),
    youAreContact: community.contactUserId === leader.id,
  };
}

/** A leader puts only themself on the page or takes only themself off it: nobody else's character is theirs to show. */
function contactAfter(
  community: CommunityRow,
  leaderId: string,
  wantsToBe: boolean
): string | null {
  if (wantsToBe) {
    return leaderId;
  }

  return community.contactUserId === leaderId ? null : community.contactUserId;
}

/*
 * A leader saves what the community looks for. Nothing in it is free text, so a public page stays public: it does
 * not go back to review as a changed description does.
 */
export async function saveRecruiting(leader: Member, input: IRecruitingInput) {
  const checked = recruitingOf(input.recruiting);

  if (!checked.ok) {
    throw ApiErrors.badRequest(checked.error);
  }

  const community = await communityById(leader.communityId);

  if (
    input.contact &&
    (await leaderCharacterOf(community.id, leader.id)) === null
  ) {
    throw ApiErrors.badRequest("you play no character in this community yet");
  }

  await db()
    .update(schema.communities)
    .set({
      recruiting: checked.wanted,
      contactUserId: contactAfter(community, leader.id, input.contact),
    })
    .where(eq(schema.communities.id, community.id));
  void auditLogService.record({
    userId: leader.id,
    communityId: community.id,
    action: AUDIT_ACTIONS.COMMUNITY_UPDATED,
    metadata: { fields: ["recruiting", "contact"] },
  });

  return recruitingFor(leader);
}
