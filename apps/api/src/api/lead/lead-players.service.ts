import { and, eq, isNull } from "drizzle-orm";

import { characterRows, factsFor, type ICharacterRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { nowMs } from "../../lib/time/now";
import { type Member, type Role } from "../../middleware/viewer.types";
import { standingLabel } from "./lead.utils";
import { type IPin } from "./lead.types";

// The owner of a community, the one member whose admin role cannot be taken away.
async function ownerIdOf(communityId: string): Promise<string | null> {
  const [community] = await db()
    .select({ owner: schema.communities.createdByUserId })
    .from(schema.communities)
    .where(eq(schema.communities.id, communityId));

  return community?.owner ?? null;
}

export async function playerList(actor: Member) {
  const chars = await characterRows(actor.communityId);
  const facts = await factsFor(actor.communityId, chars, nowMs());
  const members = await db()
    .select({ id: schema.memberships.userId, role: schema.memberships.role })
    .from(schema.memberships)
    .where(eq(schema.memberships.communityId, actor.communityId));
  const roleOf = new Map(members.map((member) => [member.id, member.role]));
  const ownerId = await ownerIdOf(actor.communityId);

  return chars.map((char: ICharacterRow) => {
    const playerFacts = requireValue(facts.get(char.id), "player facts");

    return {
      characterId: char.id,
      userId: char.userId,
      name: char.firstName,
      surname: char.surname,
      cls: char.cls,
      spec: char.spec,
      role: roleOf.get(char.userId),
      standing: standingLabel(playerFacts),
      pinned: char.corePin,
      // the web app offers no role change or removal for the viewer themselves or for the owner
      you: char.userId === actor.id,
      owner: char.userId === ownerId,
      attended: playerFacts.attended,
      of: playerFacts.of,
      noShows: playerFacts.noShows,
      benched: playerFacts.benched,
      lateCancels: playerFacts.lateCancels,
      gear: playerFacts.gear,
    };
  });
}

export async function setPlayerPin(
  actor: Member,
  characterId: string,
  pin: IPin
) {
  // the pin is on the member in this community, found by the character they play here
  const changed = await db()
    .update(schema.memberships)
    .set({ corePin: pin })
    .where(
      and(
        eq(schema.memberships.communityId, actor.communityId),
        eq(schema.memberships.characterId, characterId),
        isNull(schema.memberships.removedAt)
      )
    )
    .returning({ userId: schema.memberships.userId });

  if (changed.length === 0) {
    throw ApiErrors.notFound("no such player in this community");
  }

  return { ok: true, pinned: pin };
}

export async function setMemberRole(actor: Member, userId: string, role: Role) {
  const members = await db()
    .select({
      userId: schema.memberships.userId,
      role: schema.memberships.role,
    })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, actor.communityId),
        isNull(schema.memberships.removedAt)
      )
    );
  const target = members.find((member) => member.userId === userId);

  if (target === undefined) {
    throw ApiErrors.notFound("no such member in this community");
  }

  // nobody changes their own role, and whoever started the community keeps the admin role
  if (userId === actor.id) {
    throw ApiErrors.conflict("you cannot change your own role");
  }

  if ((await ownerIdOf(actor.communityId)) === userId && role !== ROLE.admin) {
    throw ApiErrors.conflict("the owner keeps the admin role");
  }

  // a community always keeps at least one admin
  const adminCount = members.filter(
    (member) => member.role === ROLE.admin
  ).length;

  if (target.role === ROLE.admin && role !== ROLE.admin && adminCount <= 1) {
    throw ApiErrors.conflict("a community needs at least one admin");
  }

  await db()
    .update(schema.memberships)
    .set({ role })
    .where(
      and(
        eq(schema.memberships.communityId, actor.communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return { ok: true };
}
