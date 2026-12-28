import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import { sampleCommunity } from "../../helpers/sample";
import { requireFirst } from "../../../src/lib/collections/require";
import { fakeFetch, jsonResponse } from "../../clients/http-fakes";

export const DAY = 86_400_000;

// Midday in Copenhagen, the sample players' time zone: outside quiet hours.
export const NOW = Date.UTC(2026, 11, 28, 11);

export const HOME = { guildId: "900", botToken: "bot-token" };

export const ACCESS_TOKEN = "player-access-token";

let counter = 0;

/** A player of their own for one test, so nothing another test wrote decides the answer. */
export async function newPlayer(
  values: Partial<typeof schema.users.$inferInsert> = {}
): Promise<{ id: string; discordId: string }> {
  counter += 1;
  const discordId = `reach-${process.pid}-${counter}`;
  const user = requireFirst(
    await db()
      .insert(schema.users)
      .values({ discordId, displayName: `Reach ${counter}`, ...values })
      .returning({ id: schema.users.id }),
    "user"
  );

  return { id: user.id, discordId };
}

export async function playerRow(userId: string) {
  const [row] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, userId));

  return must(row, "the player");
}

/** A raid of the sample community that starts `startsInDays` from NOW. */
export async function newRaid(
  status: "proposed" | "confirmed" | "done" | "cancelled",
  startsInDays: number
): Promise<string> {
  const community = must(await sampleCommunity(), "the sample community");
  const raid = requireFirst(
    await db()
      .insert(schema.scheduledRaids)
      .values({
        communityId: community.id,
        raidKey: "hyjal-summit",
        startsAt: new Date(NOW + startsInDays * DAY),
        lengthHours: 3,
        status,
        leaderUserId: community.createdByUserId,
      })
      .returning({ id: schema.scheduledRaids.id }),
    "raid"
  );

  return raid.id;
}

export interface IMessageInput {
  userId: string;
  raidId?: string | null;
  kind?: string;
  // minutes after NOW - 1 day that the message was written and ended, to put messages in order
  at: number;
  end: "refused" | "sent" | "skipped" | "waiting" | "lost";
  code?: number | null;
}

function endOf(input: IMessageInput, when: Date) {
  if (input.end === "refused") {
    return {
      failedAt: when,
      lastError: "POST /channels/1/messages failed with 403",
      discordErrorCode: input.code === undefined ? 50_007 : input.code,
    };
  }

  if (input.end === "lost") {
    return { failedAt: when, lastError: "network down" };
  }

  if (input.end === "sent") {
    return { sentAt: when };
  }

  return input.end === "skipped"
    ? { sentAt: when, lastError: "skipped: newer news is queued" }
    : {};
}

/** One message in the outbox, ended the way `end` says. */
export async function message(input: IMessageInput): Promise<string> {
  const when = new Date(NOW - DAY + input.at * 60_000);
  const row = requireFirst(
    await db()
      .insert(schema.outbox)
      .values({
        userId: input.userId,
        raidId: input.raidId ?? null,
        kind: input.kind ?? "raid-proposed",
        text: "Can you come?",
        attempts: input.end === "waiting" ? 0 : 1,
        createdAt: when,
        ...endOf(input, when),
      })
      .returning({ id: schema.outbox.id }),
    "message"
  );

  return row.id;
}

export async function messageRow(id: string) {
  const [row] = await db()
    .select()
    .from(schema.outbox)
    .where(eq(schema.outbox.id, id));

  return must(row, "the message");
}

/**
 * A Discord of the test's own: it trades any code for ACCESS_TOKEN, names the player, and answers "add this
 * member" the way `addMember` says.
 */
export function fakeDiscord(
  discordId: string,
  addMember: () => Response | Promise<Response>
) {
  return fakeFetch((url) => {
    if (url.endsWith("/oauth2/token")) {
      return jsonResponse({
        access_token: ACCESS_TOKEN,
        token_type: "Bearer",
        scope: "identify guilds.join",
      });
    }

    if (url.endsWith("/users/@me")) {
      return jsonResponse({
        id: discordId,
        username: "reach",
        global_name: "Reach",
      });
    }

    return addMember();
  });
}

export const added = () => jsonResponse({ user: {} }, 201);

export const alreadyMember = () => new Response(null, { status: 204 });

export const refusedWith = (status: number, code: number) => () =>
  jsonResponse({ message: "refused", code }, status);

/** Whether a message is still ended as failed. */
export async function isFailed(id: string): Promise<boolean> {
  const row = await messageRow(id);

  return row.failedAt !== null;
}

/** When the player was last confirmed in the home server, in milliseconds, and why the last try failed. */
export async function homeServerOf(
  userId: string
): Promise<{ joinedMs: number | null; error: string | null }> {
  const row = await playerRow(userId);

  return {
    joinedMs: row.homeServerJoinedAt?.getTime() ?? null,
    error: row.homeServerError,
  };
}

/** How many messages the outbox holds for a player. */
export async function messageCount(userId: string): Promise<number> {
  const rows = await db()
    .select({ id: schema.outbox.id })
    .from(schema.outbox)
    .where(eq(schema.outbox.userId, userId));

  return rows.length;
}
