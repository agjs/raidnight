import { and, eq, gt, isNull } from "drizzle-orm";
import { Elysia } from "elysia";
import { createHash, randomBytes } from "node:crypto";
import { actingName } from "../clients/postgres/acting-name";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { hasText } from "../clients/http/values.utils";
import { ApiErrors } from "../lib/errors";
import { nowMs } from "../lib/time/now";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  COMMUNITY_HEADER,
  RANK,
} from "./viewer.constants";
import { type Role, type IViewer, type Member } from "./viewer.types";

const SECONDS_PER_DAY = 86_400;
const MILLISECONDS_PER_DAY = 86_400_000;

const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function createSession(
  userId: string
): Promise<{ token: string; maxAge: number }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(nowMs() + SESSION_DAYS * MILLISECONDS_PER_DAY);

  await db()
    .insert(schema.sessions)
    .values({ tokenHash: hash(token), userId, expiresAt });

  return { token, maxAge: SESSION_DAYS * SECONDS_PER_DAY };
}

export async function endSession(token: string) {
  await db()
    .delete(schema.sessions)
    .where(eq(schema.sessions.tokenHash, hash(token)));
}

/** The value of one cookie out of a Cookie header, or null when it is not sent. */
export function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  const pairs = header.split(";").map((part) => part.trim().split("="));
  const match = pairs.find(([key]) => key === name);

  return match ? decodeURIComponent(match.slice(1).join("=")) : null;
}

async function signedInUser(token: string) {
  const [user] = await db()
    .select({
      id: schema.users.id,
      discordId: schema.users.discordId,
      displayName: actingName,
      timeZone: schema.users.timeZone,
      platformOwner: schema.users.platformOwner,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(
      and(
        eq(schema.sessions.tokenHash, hash(token)),
        gt(schema.sessions.expiresAt, new Date(nowMs()))
      )
    );

  return user ?? null;
}

async function activeMemberships(userId: string) {
  return db()
    .select({
      communityId: schema.communities.id,
      slug: schema.communities.slug,
      role: schema.memberships.role,
      defaultPresetSlug: schema.memberships.defaultPresetSlug,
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
    );
}

type IMembership = Awaited<ReturnType<typeof activeMemberships>>[number];

/** The community slug the request asks for, lower case, or null when it names none. */
function askedCommunity(request: Request): string | null {
  const header =
    request.headers.get(COMMUNITY_HEADER)?.trim().toLowerCase() ?? "";

  return hasText(header) ? header : null;
}

/*
 * The community comes from the request header (the web app sends the one in the address). Without it, a
 * person who is in exactly one community acts in that one.
 */
function chooseCommunity(
  memberships: IMembership[],
  asked: string | null
): IMembership | undefined {
  if (asked !== null) {
    return memberships.find((membership) => membership.slug === asked);
  }

  return memberships.length === 1 ? memberships.at(0) : undefined;
}

export async function viewerOf(request: Request): Promise<IViewer | null> {
  const token = cookieValue(request, SESSION_COOKIE);

  if (!hasText(token)) {
    return null;
  }

  const user = await signedInUser(token);

  if (!user) {
    return null;
  }

  const community = chooseCommunity(
    await activeMemberships(user.id),
    askedCommunity(request)
  );

  return {
    ...user,
    communityId: community?.communityId ?? null,
    communitySlug: community?.slug ?? null,
    role: community?.role ?? null,
    defaultPresetSlug: community?.defaultPresetSlug ?? null,
  };
}

/** Signed in, whatever community. For a person's own profile, characters and list of communities. */
export function requireUser(viewer: IViewer | null | undefined): IViewer {
  if (!viewer) {
    throw ApiErrors.unauthorized("sign in first");
  }

  return viewer;
}

/** The viewer as a member of a community, or null when they are not acting inside one. */
function memberOf(viewer: IViewer): Member | null {
  const { communityId, communitySlug, role } = viewer;

  return communityId === null || communitySlug === null || role === null
    ? null
    : { ...viewer, communityId, communitySlug, role };
}

export function requireRole(
  viewer: IViewer | null | undefined,
  min: Role
): Member {
  const member = memberOf(requireUser(viewer));

  if (member === null) {
    throw ApiErrors.forbidden("you are not a member of this community");
  }

  if (RANK[member.role] < RANK[min]) {
    throw ApiErrors.forbidden(`needs the ${min} role`);
  }

  return member;
}

/** The community the caller is acting in, or a refusal when they are in none. */
export function here(viewer: IViewer | null | undefined): string {
  const signedIn = requireUser(viewer);

  if (signedIn.communityId === null) {
    throw ApiErrors.forbidden("you are not a member of this community");
  }

  return signedIn.communityId;
}

export const viewerPlugin = new Elysia({ name: "viewer" }).derive(
  { as: "global" },
  async ({ request }) => ({
    viewer: await viewerOf(request),
  })
);
