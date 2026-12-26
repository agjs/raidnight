import { beforeAll, describe, expect, test } from "bun:test";
import { admitDiscordIdentity } from "../../../src/api/membership";
import {
  devSeed,
  migrateDatabase,
  schema,
  seedGameData,
  and,
  db,
  desc,
  eq,
  gt,
  inArray,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";
import { inviteCode, membership, sampleCommunity } from "../../helpers/sample";

type JsonObject = Record<string, unknown>;

interface IRes {
  status: number;
  body: unknown;
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function objectOf(res: IRes): JsonObject {
  if (!isJsonObject(res.body)) {
    throw new Error(`expected a JSON object, got status ${res.status}`);
  }

  return res.body;
}

function listOf(res: IRes): JsonObject[] {
  if (!Array.isArray(res.body)) {
    throw new Error(`expected a JSON list, got status ${res.status}`);
  }

  return res.body.filter(isJsonObject);
}

function numberField(body: JsonObject, key: string): number {
  const value = body[key];

  if (typeof value !== "number") {
    throw new Error(`expected ${key} to be a number`);
  }

  return value;
}

function textOf(record: unknown, key: "title" | "text"): string {
  if (!isJsonObject(record) || typeof record[key] !== "string") {
    throw new Error(`expected a stored ${key}`);
  }

  return record[key];
}

async function call(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<IRes> {
  const headers: Record<string, string> = {};

  if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
  }

  if (opts.token !== undefined) {
    headers.cookie = `rp_session=${opts.token}`;
  }

  const res = await app.handle(
    new Request(new URL(path, "http://test"), {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    })
  );
  const text = await res.text();
  let body: unknown = text;

  try {
    body = JSON.parse(text);
  } catch {
    // plain text body: kept as the text
  }

  return { status: res.status, body };
}

async function statusOf(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<number> {
  const res = await call(method, path, opts);

  return res.status;
}

async function userRow(name: string) {
  const [row] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return row;
}

async function tokenFor(name: string): Promise<string> {
  const user = await userRow(name);
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(user, "user").id }),
    })
  );
  const match = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  if (!match) {
    throw new Error(`no session for ${name}`);
  }

  return requireAt(must(match, "session cookie"), 1, "the captured value");
}

async function raidStatusRow(raidId: string) {
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  return must(row, "raid");
}

async function countOutbox(kind: string): Promise<number> {
  const rows = await outboxOfKind(kind);

  return rows.length;
}

async function outboxOfKind(kind: string) {
  return db().select().from(schema.outbox).where(eq(schema.outbox.kind, kind));
}

let brakk: string;
let quill: string;
let oxhide: string;

let raidId = "";

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  brakk = await tokenFor("Brakk");
  quill = await tokenFor("Quill");
  await tokenFor("Mendra");
  oxhide = await tokenFor("Oxhide");
  const [latest] = await db()
    .select({ id: schema.scheduledRaids.id })
    .from(schema.scheduledRaids)
    .where(
      and(
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]),
        gt(schema.scheduledRaids.startsAt, new Date())
      )
    )
    .orderBy(desc(schema.scheduledRaids.startsAt))
    .limit(1);

  raidId = must(latest, "latest").id;
});

describe("restoring a cancelled raid", () => {
  test("cancel, then restore: the status comes back, the told get one notice, reserves are not brought back", async () => {
    const before = await raidStatusRow(raidId);
    const told = objectOf(
      await call(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/cancel-preview`,
        {
          token: brakk,
        }
      )
    );
    const cancelledRes = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidId)}/cancel`,
      { token: brakk }
    );
    const cancelled = objectOf(cancelledRes);

    expect(cancelledRes.status).toBe(200);
    const row = await raidStatusRow(raidId);

    expect(row.status).toBe("cancelled");
    expect(row.statusBeforeCancel).toBe(before.status);

    const noticesBefore = await countOutbox("raid-restored");
    const restoredRes = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
      { token: brakk }
    );
    const restored = objectOf(restoredRes);
    const toldCount = numberField(cancelled, "told");

    expect(restoredRes.status).toBe(200);
    expect(restored.status).toBe(before.status);
    expect(restored.told).toBe(toldCount);
    expect(numberField(told, "told")).toBe(toldCount);
    expect(await countOutbox("raid-restored")).toBe(noticesBefore + toldCount);
    const after = await raidStatusRow(raidId);

    expect(after.status).toBe(before.status);
    expect(after.statusBeforeCancel).toBeNull();

    const decisions = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raidId),
          eq(schema.decisions.kind, "raid-restored")
        )
      );

    expect(decisions.length).toBe(1);
    expect(
      textOf(must(decisions[0], "decisions[0]").record, "title")
    ).toContain("restored by Brakk");
    const notices = await outboxOfKind("raid-restored");

    expect(textOf(must(notices.at(-1), "last notice"), "text")).toContain(
      "pick your reserves again"
    );
  });

  test("a raid that is not cancelled cannot be restored; a member cannot restore", async () => {
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(409);
    await call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/cancel`, {
      token: brakk,
    });
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
        {
          token: quill,
        }
      )
    ).toBe(403);
    const list = listOf(
      await call("GET", "/api/lead/cancelled", { token: brakk })
    );

    expect(list.some((r) => r.id === raidId)).toBe(true);
    expect(await statusOf("GET", "/api/lead/cancelled", { token: quill })).toBe(
      403
    );
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(200);
    const listAfter = listOf(
      await call("GET", "/api/lead/cancelled", { token: brakk })
    );

    expect(listAfter.some((r) => r.id === raidId)).toBe(false);
  });

  test("a raid that has started cannot be restored", async () => {
    await call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/cancel`, {
      token: brakk,
    });
    const row = await raidStatusRow(raidId);
    const past = new Date(Date.now() - 60 * 60 * 1000);

    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: past })
      .where(eq(schema.scheduledRaids.id, raidId));
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(409);
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: row.startsAt })
      .where(eq(schema.scheduledRaids.id, raidId));
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(200);
  });
});

describe("removed members", () => {
  test("a removed member gets one last notice naming who removed them", async () => {
    const target = must(await userRow("Mendra"), "Mendra");

    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(target.id)}/remove`,
        {
          token: brakk,
        }
      )
    ).toBe(200);
    const notes = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.userId, target.id),
          eq(schema.outbox.kind, "member-removed")
        )
      );

    expect(notes.length).toBe(1);
    expect(textOf(must(notes[0], "notes[0]"), "text")).toContain(
      "removed from The Late Shift by Brakk"
    );
  });

  test("admins see removed members and restore them; the restored member signs in without an invite", async () => {
    const target = must(await userRow("Mendra"), "Mendra");
    const list = listOf(
      await call("GET", "/api/admin/removed", { token: brakk })
    );

    expect(list.some((m) => m.userId === target.id)).toBe(true);
    expect(await statusOf("GET", "/api/admin/removed", { token: quill })).toBe(
      403
    );
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(target.id)}/restore`,
        {
          token: quill,
        }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(target.id)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(200);
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(target.id)}/restore`,
        {
          token: brakk,
        }
      )
    ).toBe(409);
    const row = must(await membership(target.id), "membership");

    expect(row.removedAt).toBeNull();
    expect(row.role).toBe("member");
    const listAfter = listOf(
      await call("GET", "/api/admin/removed", { token: brakk })
    );

    expect(listAfter.some((m) => m.userId === target.id)).toBe(false);
  });
});

describe("a member leaves the community", () => {
  test("the last admin cannot leave", async () => {
    const here = must(await sampleCommunity(), "sample community").id;
    const members = await db()
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.communityId, here));
    const admins = members.filter((m) => m.role === "admin" && !m.removedAt);

    if (admins.length > 1) {
      return;
    }

    expect(await statusOf("POST", "/api/me/leave", { token: brakk })).toBe(409);
  });

  test("a member leaves: no removal notice, the decision says they left, and the invite link brings them back", async () => {
    const user = must(await userRow("Oxhide"), "Oxhide");

    expect(await statusOf("POST", "/api/me/leave", { token: oxhide })).toBe(
      200
    );
    expect(await statusOf("GET", "/api/calendar", { token: oxhide })).toBe(403);
    expect(
      must(await membership(user.id), "membership").removedAt
    ).not.toBeNull();
    const notices = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.userId, user.id),
          eq(schema.outbox.kind, "member-removed")
        )
      );

    expect(notices.length).toBe(0);
    const [char] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, user.id));

    if (char) {
      const decisions = await db()
        .select()
        .from(schema.decisions)
        .where(
          and(
            eq(schema.decisions.subjectCharacterId, char.id),
            eq(schema.decisions.kind, "member-left")
          )
        );

      expect(decisions.length).toBeGreaterThanOrEqual(1);
      expect(textOf(must(decisions[0], "decisions[0]").record, "title")).toBe(
        "Left The Late Shift"
      );
    }

    const back = await admitDiscordIdentity({
      discordId: user.discordId,
      displayName: user.displayName,
      timeZone: "UTC",
      invite: await inviteCode(),
      adminDiscordIds: [],
    });

    expect(back.joinedSlug).toBe("the-late-shift");
    expect(must(await membership(user.id), "membership").removedAt).toBeNull();
  });
});
