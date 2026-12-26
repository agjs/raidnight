import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const api = treaty(app);

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function tokenFor(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(row, "row").id }),
    })
  );

  return requireAt(
    must(
      /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? ""),
      "the session cookie"
    ),
    1,
    "the session id"
  );
}

let quill: string;
let mageSpec = "";

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  const [mage] = await db()
    .select({ spec: schema.statWeights.spec })
    .from(schema.statWeights)
    .where(eq(schema.statWeights.class, "mage"));

  mageSpec = must(mage, "a Mage spec").spec;
});

describe("saving a character without a Battle.net sign-in", () => {
  test("the save is kept and joins the community, and it is not marked as verified", async () => {
    const made = await api.api.me.character.put(
      {
        id: "new",
        firstName: "Quilltwo",
        surname: "Alt",
        region: "EU",
        faction: "Horde",
        class: "Mage",
        mainRole: "ranged",
        spec: mageSpec,
      },
      signedInAs(quill)
    );

    expect(made.status).toBe(200);
    const [saved] = await db()
      .select({ verifiedAt: schema.characters.verifiedAt })
      .from(schema.characters)
      .where(eq(schema.characters.firstName, "Quilltwo"));

    expect(must(saved, "the saved character").verifiedAt).toBeNull();
  });
});
