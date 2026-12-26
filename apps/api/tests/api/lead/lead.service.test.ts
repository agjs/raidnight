import { beforeAll, describe, expect, test } from "bun:test";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  stringField,
  tokenFor,
  userIdOf,
} from "../communities/communities.test-helpers";

const LEAD_RAIDS = "/api/lead/raids";

// Admission, removal, raids and roles: these run the community's members through the places they meet other features.

let mendra = "";
let vexa = "";
let brakk = "";
let raidKey = "";

beforeAll(async () => {
  ({ mendra, vexa, brakk, raidKey } = await seedCommunityFixtures());
});
describe("starting a raid", () => {
  test("members and helpers cannot start a raid; a leader and an admin can", async () => {
    expect(
      await statusOf("POST", LEAD_RAIDS, {
        body: { raidKey, lengthHours: 3 },
      })
    ).toBe(401);
    expect(
      await statusOf("POST", LEAD_RAIDS, {
        token: await tokenFor("Oxhide"),
        body: { raidKey, lengthHours: 3 },
      })
    ).toBe(403);
    expect(
      await statusOf("POST", LEAD_RAIDS, {
        token: mendra,
        body: { raidKey, lengthHours: 3 },
      })
    ).toBe(403);
    const leader = await call("POST", LEAD_RAIDS, {
      token: vexa,
      body: { raidKey, lengthHours: 3 },
    });

    expect(leader.status).toBe(200);
    const raidId = stringField(objectOf(leader), "raidId");

    expect(typeof raidId).toBe("string");
    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    expect(must(row, "the new raid").status).toBe("proposed");
    expect(must(row, "the new raid").leaderUserId).toBe(await userIdOf("Vexa"));
    expect(
      await statusOf("POST", LEAD_RAIDS, {
        token: brakk,
        body: { raidKey, lengthHours: 2 },
      })
    ).toBe(200);
  });
});

describe("a raid with no known length", () => {
  test("a leader starts a raid without saying how long it runs; three hours are assumed and no end is promised", async () => {
    const res = await call("POST", LEAD_RAIDS, {
      token: vexa,
      body: { raidKey },
    });

    expect(res.status).toBe(200);
    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(
        eq(schema.scheduledRaids.id, stringField(objectOf(res), "raidId"))
      );

    expect(row).toMatchObject({ lengthHours: 3, lengthKnown: false });
    const known = await call("POST", LEAD_RAIDS, {
      token: vexa,
      body: { raidKey, lengthHours: 4 },
    });
    const [knownRow] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(
        eq(schema.scheduledRaids.id, stringField(objectOf(known), "raidId"))
      );

    expect(knownRow).toMatchObject({ lengthHours: 4, lengthKnown: true });
    expect(
      await statusOf("POST", LEAD_RAIDS, {
        token: vexa,
        body: { raidKey, lengthHours: 0 },
      })
    ).toBe(422);
  });
});
