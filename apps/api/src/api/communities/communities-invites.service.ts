import { and, eq, isNull } from "drizzle-orm";
import {
  DEFAULT_INVITE_EXPIRY,
  INVITE_DAY_MS,
  INVITE_EXPIRY_DAYS,
} from "./communities.constants";
import { latestCharacterOf } from "./communities.service";
import {
  type Door,
  type IInviteTarget,
  type InviteExpiry,
} from "./communities.types";
import { newInviteCode } from "./communities.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { requireFirst } from "../../lib/collections/require";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { nowMs } from "../../lib/time/now";

/** The community an invite code opens, and why it does not: unknown code, or past its date. */
export async function targetOfInviteCode(
  code: string | null | undefined,
  now = nowMs()
): Promise<IInviteTarget> {
  if (code === null || code === undefined || code === "") {
    return { community: null, problem: "invalid" };
  }

  const [row] = await db()
    .select()
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.inviteCode, code),
        isNull(schema.communities.closedAt)
      )
    );

  if (!row) {
    return { community: null, problem: "invalid" };
  }

  const expired =
    row.inviteExpiresAt !== null && row.inviteExpiresAt.getTime() <= now;

  return { community: row, problem: expired ? "expired" : null };
}

/** Joins the community of a valid invite code. A removed member comes back as a member. Returns null for a bad code. */
export async function joinWithInvite(
  userId: string,
  code: string | null | undefined,
  now = nowMs()
): Promise<{ slug: string; joined: boolean } | null> {
  const { community, problem } = await targetOfInviteCode(code, now);

  return community === null || problem !== null
    ? null
    : enterCommunity(community, userId, { by: "invite" }, now);
}

/*
 * Makes a person a member of a community they hold an invitation to; the caller has checked the invitation. Someone
 * who is a member already stays as they are. The audit log keeps how they came in: by the invite link, or by the
 * link of a raid and which raid.
 */
export async function enterCommunity(
  community: { id: string; slug: string },
  userId: string,
  door: Door,
  now = nowMs()
): Promise<{ slug: string; joined: boolean }> {
  const [existing] = await db()
    .select()
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, community.id),
        eq(schema.memberships.userId, userId)
      )
    );

  if (existing && !existing.removedAt) {
    return { slug: community.slug, joined: false };
  }

  const characterId =
    existing?.characterId ?? (await latestCharacterOf(userId));

  await db()
    .insert(schema.memberships)
    .values({
      communityId: community.id,
      userId,
      role: ROLE.member,
      characterId,
    })
    .onConflictDoUpdate({
      target: [schema.memberships.communityId, schema.memberships.userId],
      set: {
        removedAt: null,
        role: ROLE.member,
        characterId,
        joinedAt: new Date(now),
      },
    });

  void auditLogService.record({
    userId,
    communityId: community.id,
    action: AUDIT_ACTIONS.MEMBERSHIP_JOINED,
    resource: door.by === "raid_link" ? `raid:${door.raidId}` : undefined,
    metadata: { ...door, cameBack: existing !== undefined },
  });

  return { slug: community.slug, joined: true };
}

/** The expiry of a new invite link, from now, or null for a link that never expires. */
export function expiryOfInvite(expiry: InviteExpiry, now: number) {
  const days = INVITE_EXPIRY_DAYS[expiry];

  return days === null ? null : new Date(now + days * INVITE_DAY_MS);
}

/** Replaces a community's link with a new code that expires as chosen. The old link stops working. */
export async function replaceInvite(
  communityId: string,
  expiry: InviteExpiry = DEFAULT_INVITE_EXPIRY,
  now = nowMs()
) {
  return requireFirst(
    await db()
      .update(schema.communities)
      .set({
        inviteCode: newInviteCode(),
        inviteExpiresAt: expiryOfInvite(expiry, now),
      })
      .where(eq(schema.communities.id, communityId))
      .returning(),
    "row"
  );
}
