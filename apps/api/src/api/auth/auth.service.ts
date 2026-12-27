import { eq } from "drizzle-orm";
import { slugOfRaidFor } from "../communities";
import { admitDiscordIdentity } from "../membership";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { ApiErrors } from "../../lib/errors";
import { DISCORD_ME_URL, DISCORD_TOKEN_URL } from "./auth.constants";
import { hasText } from "./auth.utils";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function accessTokenOf(body: unknown): string {
  if (isRecord(body) && typeof body.access_token === "string") {
    return body.access_token;
  }

  throw ApiErrors.badGateway("Discord refused the sign-in code");
}

function discordUserOf(body: unknown): {
  discordId: string;
  displayName: string;
} {
  if (!isRecord(body) || typeof body.id !== "string") {
    throw ApiErrors.badGateway("could not read the Discord user");
  }

  const globalName =
    typeof body.global_name === "string" ? body.global_name : null;
  const username = typeof body.username === "string" ? body.username : body.id;

  return { discordId: body.id, displayName: globalName ?? username };
}

/*
 * Exchanges the sign-in code with Discord and reads the user's identity. It needs a live Discord application, so
 * the test suite does not reach it.
 */
export async function discordIdentityOf(code: string) {
  const tokenRes = await fetch(DISCORD_TOKEN_URL, {
    signal: AbortSignal.timeout(15_000),
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: env.DISCORD_REDIRECT_URI,
    }),
  });

  if (!tokenRes.ok) {
    throw ApiErrors.badGateway("Discord refused the sign-in code");
  }

  const accessToken = accessTokenOf(await tokenRes.json());
  const meRes = await fetch(DISCORD_ME_URL, {
    signal: AbortSignal.timeout(15_000),
    headers: { authorization: `Bearer ${accessToken}` },
  });

  if (!meRes.ok) {
    throw ApiErrors.badGateway("could not read the Discord user");
  }

  return discordUserOf(await meRes.json());
}

export async function signInWithDiscord(
  code: string,
  timeZone: string,
  invite: string | null
) {
  const identity = await discordIdentityOf(code);

  return admitDiscordIdentity({
    discordId: identity.discordId,
    displayName: identity.displayName,
    timeZone,
    invite,
  });
}

/*
 * Where a sign-in ends. An invite link lands in its community and a raid link on its raid; the raid is opened
 * only for a member of its community, and with an invite only when it is a raid of the community just joined.
 * Everything else is the start page, which shows the person's communities.
 */
export async function landingAfterSignIn(
  admitted: { userId: string; joinedSlug: string | null },
  raidId: string | null
): Promise<string> {
  const { userId, joinedSlug } = admitted;
  const home = hasText(joinedSlug)
    ? `/c/${encodeURIComponent(joinedSlug)}`
    : "/";

  if (raidId === null) {
    return home;
  }

  const raidSlug = await slugOfRaidFor(userId, raidId);
  const elsewhere = hasText(joinedSlug) && raidSlug !== joinedSlug;

  return raidSlug === null || elsewhere
    ? home
    : `/c/${encodeURIComponent(raidSlug)}/raid/${encodeURIComponent(raidId)}`;
}

export async function devUserOf(userId: string) {
  const [user] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, userId));

  if (!user) {
    throw ApiErrors.notFound("no such dev user");
  }

  return user;
}
