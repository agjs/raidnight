import { beforeAll, describe, expect, test } from "bun:test";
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

function numberField(body: JsonObject, key: string): number {
  const value = body[key];

  if (typeof value !== "number") {
    throw new Error(`expected ${key} to be a number`);
  }

  return value;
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

let vexa: string;
let quill: string;
let mendra: string;

let raidId = "";

let pool = 0;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  vexa = await tokenFor("Vexa");
  quill = await tokenFor("Quill");
  mendra = await tokenFor("Mendra");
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
  const users = await db()
    .selectDistinct({ userId: schema.characters.userId })
    .from(schema.characters);

  pool = users.length;
});

describe("who may read the unanswered count", () => {
  test("a member and a helper are refused; a leader and an admin may read it", async () => {
    expect(
      await statusOf(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        {
          token: quill,
        }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        {
          token: mendra,
        }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        {
          token: vexa,
        }
      )
    ).toBe(200);
  });

  test("an unknown raid is not found", async () => {
    expect(
      await statusOf(
        "GET",
        "/api/lead/raids/00000000-0000-4000-8000-000000000000/unanswered",
        { token: vexa }
      )
    ).toBe(404);
  });
});

describe("count and pool", () => {
  test("the pool is every player with a character; the count is those who have not answered", async () => {
    const body = objectOf(
      await call(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        {
          token: vexa,
        }
      )
    );

    expect(body.pool).toBe(pool);
    expect(numberField(body, "count")).toBeLessThanOrEqual(pool);
    expect(numberField(body, "count")).toBeGreaterThanOrEqual(0);
  });

  test("an answer takes that player out of the count; answering again changes nothing", async () => {
    const before = objectOf(
      await call(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        { token: vexa }
      )
    );
    const quillId = must(await userRow("Quill"), "Quill").id;
    const answers = await db()
      .select()
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, raidId),
          eq(schema.raidAnswers.userId, quillId)
        )
      );
    const wasAnswered = answers.length > 0;
    const first = await call(
      "POST",
      `/api/raids/${encodeURIComponent(raidId)}/standing`,
      {
        token: quill,
        body: { answer: "in" },
      }
    );

    expect(first.status).toBe(200);
    const once = objectOf(
      await call(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        { token: vexa }
      )
    );
    const stillCounted = await db()
      .select()
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, raidId),
          eq(schema.raidAnswers.userId, quillId)
        )
      );

    expect(stillCounted.length).toBe(1);
    expect(once.pool).toBe(before.pool);
    expect(numberField(once, "count")).toBe(
      numberField(before, "count") - (wasAnswered ? 0 : 1)
    );

    await call("POST", `/api/raids/${encodeURIComponent(raidId)}/standing`, {
      token: quill,
      body: { answer: "out" },
    });
    const again = objectOf(
      await call(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidId)}/unanswered`,
        { token: vexa }
      )
    );

    expect(again.count).toBe(once.count);
    expect(again.pool).toBe(before.pool);
  });
});
