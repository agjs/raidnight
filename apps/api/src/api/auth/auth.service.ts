import { eq } from "drizzle-orm";
import { slugOfRaidFor } from "../communities";
import { admitDiscordIdentity } from "../membership";
import { joinHomeServer } from "../reach";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { homeServerConfig } from "../../config/integrations";
import { type FetchLike } from "../../clients/http/http-client.types";
import { nowMs } from "../../lib/time/now";
import { ApiErrors } from "../../lib/errors";
import { DISCORD_ME_URL, DISCORD_TOKEN_URL } from "./auth.constants";
import { type ISignInCarried, type ISignInDeps } from "./auth.types";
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
 * Exchanges the sign-in code with Discord and reads the user's identity. The access token is given back for the
 * one call that adds the player to the home server; it is never stored or logged.
 */
export async function discordGrantOf(code: string, fetchFn: FetchLike = fetch) {
  const tokenRes = await fetchFn(DISCORD_TOKEN_URL, {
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
  const meRes = await fetchFn(DISCORD_ME_URL, {
    signal: AbortSignal.timeout(15_000),
    headers: { authorization: `Bearer ${accessToken}` },
  });

  if (!meRes.ok) {
    throw ApiErrors.badGateway("could not read the Discord user");
  }

  return { accessToken, identity: discordUserOf(await meRes.json()) };
}

function liveDeps(): ISignInDeps {
  return { fetchFn: fetch, home: homeServerConfig(), now: nowMs };
}

/*
 * Signs a Discord identity in and, when the server has a home Discord server, adds the player to it so the bot
 * may message them. What the sign-in carried (an invite code, a raid's link) joins a community on the way. Being
 * added can fail (Discord's limit on servers, a ban, Discord down): the sign-in stands
 * either way, and the reason is kept on the player.
 */
export async function signInWithDiscord(
  code: string,
  carried: ISignInCarried,
  deps: ISignInDeps = liveDeps()
) {
  const { accessToken, identity } = await discordGrantOf(code, deps.fetchFn);
  const admitted = await admitDiscordIdentity({
    discordId: identity.discordId,
    displayName: identity.displayName,
    timeZone: carried.timeZone,
    invite: carried.invite,
    raidId: carried.raidId,
  });

  if (deps.home !== null) {
    await joinHomeServer(
      { userId: admitted.userId, discordId: identity.discordId, accessToken },
      { home: deps.home, fetchFn: deps.fetchFn, now: deps.now }
    );
  }

  return admitted;
}

/*
 * Where a sign-in ends. An invite link lands in its community and a raid link on its raid: the link of an open raid
 * has joined its community on the way. The raid is opened only for a member of its community, and with an invite
 * only when it is a raid of the community just joined.
 * Everything else is the start page, which shows the person's communities. A member the site sent to Discord
 * to be added to the home server comes back to the page they were on.
 */
export async function landingAfterSignIn(
  admitted: { userId: string; joinedSlug: string | null },
  raidId: string | null,
  back: string | null = null
): Promise<string> {
  const { userId, joinedSlug } = admitted;

  // sent to Discord from a page of the site, to be added to the home server: back to that page
  if (back !== null && !hasText(joinedSlug)) {
    return back;
  }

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
