import { eq } from "drizzle-orm";
import { joinWithInvite, joinWithRaidLink } from "../communities";
import { type IAdmission, type IIdentity } from "./membership-admission.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { hasText } from "../../clients/http/values.utils";
import { DEFAULT_SERVER_TIME_ZONE } from "../../lib/time/server-time.constants";
import { requireFirst } from "../../lib/collections/require";

export async function admitDiscordIdentity(
  who: IIdentity
): Promise<IAdmission> {
  const platformOwner = (who.adminDiscordIds ?? env.ADMIN_DISCORD_IDS).includes(
    who.discordId
  );
  const [existing] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.discordId, who.discordId));
  const userId = existing
    ? await refreshUser(existing.id, who, platformOwner)
    : await createUser(who, platformOwner);
  const joined = await joinOnTheWay(userId, who);

  return { userId, created: !existing, joinedSlug: joined?.slug ?? null };
}

/*
 * A sign-in that carries an invitation joins on the way. The invite link comes first; without one that works, the
 * link of an open raid joins the raid's community.
 */
async function joinOnTheWay(userId: string, who: IIdentity) {
  const byInvite = hasText(who.invite)
    ? await joinWithInvite(userId, who.invite)
    : null;

  return byInvite !== null || !hasText(who.raidId)
    ? byInvite
    : joinWithRaidLink(userId, who.raidId);
}

async function refreshUser(
  userId: string,
  who: IIdentity,
  platformOwner: boolean
): Promise<string> {
  await db()
    .update(schema.users)
    .set({
      displayName: who.displayName,
      platformOwner,
    })
    .where(eq(schema.users.id, userId));

  return userId;
}

async function createUser(
  who: IIdentity,
  platformOwner: boolean
): Promise<string> {
  const row = requireFirst(
    await db()
      .insert(schema.users)
      .values({
        discordId: who.discordId,
        displayName: who.displayName,
        // server time: the clock follows the region of the character they make, never the browser
        timeZone: DEFAULT_SERVER_TIME_ZONE,
        platformOwner,
      })
      .returning({ id: schema.users.id }),
    "row"
  );

  return row.id;
}
