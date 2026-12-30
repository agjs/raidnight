import { eq } from "drizzle-orm";
import { charactersOf, playingCharacterId } from "./profile-character.service";
import { isKnownTimeZone } from "./profile.utils";
import { communitiesOf } from "../communities";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { type IViewer } from "../../middleware/viewer.types";

/**
 * The signed-in person: who they are, every character they have, the communities they are in, and the
 * character they play in the community they are acting in (their latest one when they are in none).
 */
export async function meAccount(viewer: IViewer) {
  const characters = await charactersOf(viewer.id);
  const playingId = await playingCharacterId(viewer);
  const communities = await communitiesOf(viewer.id);
  const [usual] = await db()
    .select({ userId: schema.usualQuarters.userId })
    .from(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, viewer.id))
    .limit(1);

  return {
    user: viewer,
    // without usual times the planner never counts the player free, so the site asks for them once
    usualTimesSet: usual !== undefined,
    character:
      characters.find((character) => character.id === playingId) ?? null,
    characters,
    communities,
  };
}

export async function readCraftSharing(viewer: IViewer) {
  const [user] = await db()
    .select({ enabled: schema.users.shareAltCrafts })
    .from(schema.users)
    .where(eq(schema.users.id, viewer.id));

  return { enabled: user?.enabled ?? false };
}

export async function setCraftSharing(viewer: IViewer, enabled: boolean) {
  await db()
    .update(schema.users)
    .set({ shareAltCrafts: enabled })
    .where(eq(schema.users.id, viewer.id));

  return { enabled };
}

// Whether the bot may write to the player on Discord.
export async function readMessagesOff(viewer: IViewer) {
  const [user] = await db()
    .select({ off: schema.users.messagesOff })
    .from(schema.users)
    .where(eq(schema.users.id, viewer.id));

  return { off: user?.off ?? false };
}

export async function setMessagesOff(viewer: IViewer, off: boolean) {
  await db()
    .update(schema.users)
    .set({ messagesOff: off })
    .where(eq(schema.users.id, viewer.id));

  return { off };
}

/*
 * Kept for clients that still send their browser's zone. A player's clock is server time now: it follows the region
 * of their character (see saveCharacter), so a zone sent here is checked and then left unused.
 */
export function setTimeZone(timeZone: string | undefined) {
  if (timeZone !== undefined && !isKnownTimeZone(timeZone)) {
    throw ApiErrors.badRequest("unknown time zone");
  }

  return { ok: true };
}
