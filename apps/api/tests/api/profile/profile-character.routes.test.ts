import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

const api = treaty(app);

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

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

let quill: string, mendra: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  mendra = await tokenFor("Mendra");
});

describe("my character", () => {
  test("a character with a role the class cannot play is refused", async () => {
    expect(
      await statusOf(
        api.api.me.character.put(
          {
            firstName: "Quill",
            surname: "Ashenvale",
            region: "EU",
            faction: "Horde",
            class: "Mage",
            mainRole: "tank",
            spec: "fire",
          },
          signedInAs(quill)
        )
      )
    ).toBe(400);
  });

  test("a second spec is saved and returned; its role is derived from it, and it must be another role", async () => {
    const meResponse = await api.api.me.get(signedInAs(mendra));
    const me = must(meResponse.data?.character, "Mendra's character");
    const body = {
      firstName: me.firstName,
      surname: me.surname,
      region: "EU",
      faction: "Horde",
      class: "Priest",
      mainRole: "healer",
      spec: "holy",
      secondSpec: "shadow",
      switchOk: true,
    } as const;
    const saved = await api.api.me.character.put(body, signedInAs(mendra));

    expect(saved.status).toBe(200);
    expect(saved.data?.secondRole).toBe("ranged");
    const afterResponse = await api.api.me.get(signedInAs(mendra));
    const after = must(afterResponse.data?.character, "Mendra's character");

    expect(after.secondSpec).toBe("shadow");
    expect(after.secondRole).toBe("ranged");
    expect(after.switchOk).toBe(true);
    const same = await api.api.me.character.put(
      { ...body, secondSpec: "holy" },
      signedInAs(mendra)
    );

    expect(same.status).toBe(400);
    await api.api.me.character.put(
      { ...body, secondSpec: null },
      signedInAs(mendra)
    );
  });
});
