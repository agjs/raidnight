import { beforeAll, describe, expect, test } from "bun:test";
import { unreachableFor } from "../../../src/api/web/web-lead-reach.service";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import { sampleCommunity } from "../../helpers/sample";
import {
  call,
  seedCommunityFixtures,
  userIdOf,
} from "../communities/communities.test-helpers";

let raid: typeof schema.scheduledRaids.$inferSelect;
let vexa = "";

beforeAll(async () => {
  const fixtures = await seedCommunityFixtures();
  const community = must(await sampleCommunity(), "the sample community");
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.communityId, community.id));

  raid = must(row, "a sample raid");
  vexa = fixtures.vexa;
});

describe("the players a leader is told the bot cannot reach", () => {
  test("the sample community without a home server: the one player Discord refused, out of everyone", async () => {
    expect(await unreachableFor(raid)).toEqual({
      names: ["Fenwick"],
      players: 45,
    });
  });

  test("a player who switches the messages off is counted, in name order", async () => {
    await db()
      .update(schema.users)
      .set({ messagesOff: true })
      .where(eq(schema.users.id, await userIdOf("Brakk")));

    expect(await unreachableFor(raid)).toEqual({
      names: ["Brakk", "Fenwick"],
      players: 45,
    });
  });

  test("the leader's page gets the names and the total", async () => {
    const res = await call(
      "GET",
      `/api/lead/raids/${encodeURIComponent(raid.id)}/unanswered`,
      { token: vexa }
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      unreachable: ["Brakk", "Fenwick"],
      players: 45,
    });
  });
});
