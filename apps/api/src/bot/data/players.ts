import { and, asc, eq, isNull } from "drizzle-orm";
import { characterRows } from "../../api/raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import {
  ROLE,
  type MembershipRole,
} from "../../lib/membership/membership-roles.constants";
import { type IPlayer, type IPlayerMembership } from "./data.types";

interface IMembershipRow {
  communityId: string;
  role: MembershipRole;
  characterId: string | null;
}

export async function playerByDiscord(
  discordId: string
): Promise<IPlayer | null> {
  const [user] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.discordId, discordId));

  return user ? withMemberships(user) : null;
}

export async function playerById(userId: string): Promise<IPlayer | null> {
  const [user] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, userId));

  return user ? withMemberships(user) : null;
}

/** The player with the role and character they have in one community (member with no character if they are not in it). */
export function inCommunity(player: IPlayer, communityId: string): IPlayer {
  const membership = player.memberships.find(
    (candidate) => candidate.communityId === communityId
  );

  return {
    ...player,
    role: membership?.role ?? ROLE.member,
    character: membership?.character ?? null,
  };
}

async function withMemberships(
  user: typeof schema.users.$inferSelect
): Promise<IPlayer> {
  const rows = await activeMembershipRows(user.id);
  const memberships = await Promise.all(rows.map(membershipOf));
  const first =
    memberships.find((membership) => membership.character !== null) ??
    memberships.at(0);

  return {
    id: user.id,
    discordId: user.discordId,
    displayName: user.displayName,
    timeZone: user.timeZone,
    messagesOff: user.messagesOff,
    role: first?.role ?? ROLE.member,
    character: first?.character ?? null,
    memberships,
  };
}

// Memberships in communities that are still open and where the person has not been removed, oldest first.
async function activeMembershipRows(userId: string): Promise<IMembershipRow[]> {
  return db()
    .select({
      communityId: schema.memberships.communityId,
      role: schema.memberships.role,
      characterId: schema.memberships.characterId,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.memberships.communityId)
    )
    .where(
      and(
        eq(schema.memberships.userId, userId),
        isNull(schema.memberships.removedAt),
        isNull(schema.communities.closedAt)
      )
    )
    .orderBy(asc(schema.memberships.joinedAt));
}

async function membershipOf(row: IMembershipRow): Promise<IPlayerMembership> {
  const characters =
    row.characterId === null
      ? []
      : await characterRows(row.communityId, [row.characterId]);

  return {
    communityId: row.communityId,
    role: row.role,
    character: characters.at(0) ?? null,
  };
}
