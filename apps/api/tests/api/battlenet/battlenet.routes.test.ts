import { beforeAll, describe, expect, test } from "bun:test";
import { linkBattlenet } from "../../../src/api/battlenet";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const href = (slug: string) => ({
  href: `https://eu.api.blizzard.com/profile/wow/character/${encodeURIComponent(slug)}?namespace=profile-forever-eu`,
});

const account = (id: number, slugs: string[]) => ({
  id,
  wow_accounts: [
    {
      id: 1,
      characters: slugs.map((slug) => ({
        name: slug.split("-")[0],
        character: href(slug),
      })),
    },
  ],
});

async function someone(index: number) {
  const chars = await db()
    .select()
    .from(schema.characters)
    .orderBy(schema.characters.createdAt, schema.characters.id);
  const c = chars[index];

  return {
    userId: must(c, "c").userId,
    slug: `${must(c, "c").firstName}-${must(c, "c").surname}`.toLowerCase(),
    id: must(c, "c").id,
    region: must(c, "c").region.toLowerCase(),
  };
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData();
  await devSeed();
  await db().update(schema.users).set({ battlenetId: null });
  await db().update(schema.characters).set({ verifiedAt: null });
});

describe("linking Battle.net", () => {
  test("a character on the account becomes verified; one that is not stays unverified", async () => {
    const me = await someone(0);
    const result = await linkBattlenet(
      me.userId,
      new Map([[me.region, account(1001, [me.slug, "someone-else"])]])
    );

    expect(result.verified.length).toBe(1);
    const [row] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, me.id));

    expect(must(row, "row").verifiedAt).not.toBeNull();
    const [user] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, me.userId));

    expect(must(user, "user").battlenetId).toBe("1001");
  });
  test("the same first name with another surname is not the same character", async () => {
    const me = await someone(1);
    const [first = ""] = me.slug.split("-");
    const result = await linkBattlenet(
      me.userId,
      new Map([[me.region, account(1002, [`${first}-notmine`])]])
    );

    expect(result.verified).toEqual([]);
    expect(result.notOnAccount.length).toBeGreaterThan(0);
    const [row] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, me.id));

    expect(must(row, "row").verifiedAt).toBeNull();
  });
  test("one Battle.net account cannot be linked by two players", async () => {
    const other = await someone(2);

    await expect(
      linkBattlenet(
        other.userId,
        new Map([[other.region, account(1001, [other.slug])]])
      )
    ).rejects.toThrow("linked to another player");
    const [row] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, other.id));

    expect(must(row, "row").verifiedAt).toBeNull();
  });
  test("a character that left the account loses the mark on the next check", async () => {
    const me = await someone(0);

    await linkBattlenet(me.userId, new Map([[me.region, account(1001, [])]]));
    const [row] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, me.id));

    expect(must(row, "row").verifiedAt).toBeNull();
  });
});
