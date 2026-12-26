import { eq } from "drizzle-orm";
import { joinWithInvite } from "../communities";
import { type IAdmission, type IIdentity } from "./membership-admission.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { hasText } from "../../clients/http/values.utils";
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
  const joined = hasText(who.invite)
    ? await joinWithInvite(userId, who.invite)
    : null;

  return { userId, created: !existing, joinedSlug: joined?.slug ?? null };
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
      timeZone: who.timeZone,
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
        timeZone: who.timeZone,
        platformOwner,
      })
      .returning({ id: schema.users.id }),
    "row"
  );

  return row.id;
}
