import {
  devSeed,
  migrateDatabase,
  schema,
  seedGameData,
  db,
  eq,
} from "../../helpers/db";
import { must } from "../../helpers/must";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";

export type JsonObject = Record<string, unknown>;

export interface IRes {
  status: number;
  body: unknown;
}

export interface IRequestOptions {
  body?: unknown;
  token?: string;
}

export interface ISeedFixtures {
  quill: string;
  mendra: string;
  vexa: string;
  brakk: string;
  raidKey: string;
}

const quietLog = (): void => undefined;

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function call(
  method: string,
  path: string,
  opts: IRequestOptions = {}
): Promise<IRes> {
  const headers: Record<string, string> = {};

  if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
  }

  if (opts.token !== undefined && opts.token !== "") {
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

  try {
    const parsed: unknown = JSON.parse(text);

    return { status: res.status, body: parsed };
  } catch {
    return { status: res.status, body: text };
  }
}

export async function statusOf(
  method: string,
  path: string,
  opts: IRequestOptions = {}
): Promise<number> {
  const res = await call(method, path, opts);

  return res.status;
}

/** Calls the API as a signed-in person, naming the community in the header. */
export async function withCommunity(
  token: string,
  slug: string,
  path: string
): Promise<IRes> {
  const res = await app.handle(
    new Request(new URL(path, "http://test"), {
      headers: { cookie: `rp_session=${token}`, "x-community": slug },
    })
  );
  const body: unknown = await res.json().catch(() => null);

  return { status: res.status, body };
}

export async function statusWithCommunity(
  token: string,
  slug: string,
  path: string
): Promise<number> {
  const res = await withCommunity(token, slug, path);

  return res.status;
}

export function objectOf(res: IRes): JsonObject {
  if (!isJsonObject(res.body)) {
    throw new Error(`expected a JSON object, got status ${res.status}`);
  }

  return res.body;
}

export function arrayOf(res: IRes): JsonObject[] {
  const body: unknown = res.body;

  if (!Array.isArray(body) || !body.every(isJsonObject)) {
    throw new Error(
      `expected a JSON array of objects, got status ${res.status}`
    );
  }

  return body;
}

export function objectField(object: JsonObject, key: string): JsonObject {
  const value = object[key];

  if (!isJsonObject(value)) {
    throw new Error(`expected ${key} to be an object`);
  }

  return value;
}

export function arrayField(object: JsonObject, key: string): JsonObject[] {
  const value: unknown = object[key];

  if (!Array.isArray(value) || !value.every(isJsonObject)) {
    throw new Error(`expected ${key} to be an array of objects`);
  }

  return value;
}

export function numberField(object: JsonObject, key: string): number {
  const value = object[key];

  if (typeof value !== "number") {
    throw new Error(`expected ${key} to be a number`);
  }

  return value;
}

export function stringField(object: JsonObject, key: string): string {
  const value = object[key];

  if (typeof value !== "string") {
    throw new Error(`expected ${key} to be a string`);
  }

  return value;
}

export async function userRow(name: string) {
  const [row] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return row;
}

export async function userIdOf(name: string): Promise<string> {
  return must(await userRow(name), `user ${name}`).id;
}

export async function tokenFor(name: string): Promise<string> {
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

  return requireAt(match, 1, "the captured session token");
}

/** Migrates, seeds the game data and the dev community, and signs in the dev people the tests use. */
export async function seedCommunityFixtures(): Promise<ISeedFixtures> {
  await migrateDatabase();
  await seedGameData(quietLog);
  await devSeed(quietLog);

  const [def] = await db().select({ key: schema.raids.key }).from(schema.raids);

  return {
    quill: await tokenFor("Quill"),
    mendra: await tokenFor("Mendra"),
    vexa: await tokenFor("Vexa"),
    brakk: await tokenFor("Brakk"),
    raidKey: must(def, "raid definition").key,
  };
}
