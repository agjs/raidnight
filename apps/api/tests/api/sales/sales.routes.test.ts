import { beforeAll, describe, expect, test } from "bun:test";
import { Type, type Static, type TSchema } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import {
  PROPOSE_RESPONSE,
  SALE_LIST_RESPONSE,
} from "../../../src/api/sales/sales.schemas";
import { voteOnSale } from "../../../src/api/sales";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { tally, votesNeeded, salePrice } from "../../../src/lib/sales/sales";
import { must } from "../../helpers/must";

interface IResponse {
  status: number;
  body: unknown;
}

// Shapes of the responses this file reads. Only the fields the checks use are listed.
const CALENDAR_BODY = Type.Array(
  Type.Object({ key: Type.String(), raidId: Type.String() })
);

const LOOT_ITEM = Type.Object({
  id: Type.Number(),
  canUse: Type.Boolean(),
  reservedByMe: Type.Boolean(),
  hold: Type.Optional(Type.Union([Type.Null(), Type.Object({})])),
  sale: Type.Optional(
    Type.Union([Type.Null(), Type.Object({ price: Type.Number() })])
  ),
});

const LOOT_BODY = Type.Object({
  items: Type.Array(LOOT_ITEM),
  picks: Type.Array(Type.Number()),
});

const ME_BODY = Type.Object({
  character: Type.Object({ id: Type.String() }),
});

// The body of a response, checked against the shape the test reads. A body of another shape fails the test.
function bodyOf<S extends TSchema>(shape: S, response: IResponse): Static<S> {
  if (!Value.Check(shape, response.body)) {
    throw new Error(
      `unexpected body (status ${response.status}): ${JSON.stringify(response.body)}`
    );
  }

  return response.body;
}

type ILootItem = Static<typeof LOOT_ITEM>;
type ISaleView = Static<typeof SALE_LIST_RESPONSE>[number];

async function call(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<IResponse> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };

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
    /* plain text */
  }

  return { status: res.status, body };
}

// The status of a call, for checks that only read the answer code.
async function statusOf(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<number> {
  const res = await call(method, path, opts);

  return res.status;
}

async function userIdNamed(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, `the user ${name}`).id;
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

let quill: string,
  vexa: string,
  raidId: string,
  voters: string[],
  items: ILootItem[];

const saleOf = async (
  token: string,
  itemId: number
): Promise<ISaleView | undefined> =>
  bodyOf(
    SALE_LIST_RESPONSE,
    await call("GET", `/api/raids/${encodeURIComponent(raidId)}/sales`, {
      token,
    })
  ).find((sale) => sale.itemId === itemId);

const lootOf = async (token: string) =>
  bodyOf(
    LOOT_BODY,
    await call("GET", `/api/raids/${encodeURIComponent(raidId)}/loot`, {
      token,
    })
  );

const lootItemsOf = async (token: string) => {
  const loot = await lootOf(token);

  return loot.items;
};

const lootPicksOf = async (token: string) => {
  const loot = await lootOf(token);

  return loot.picks;
};

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  const calendar = bodyOf(
    CALENDAR_BODY,
    await call("GET", "/api/calendar", { token: quill })
  );

  raidId = must(
    calendar.find((raid) => raid.key === "barrow-deeps"),
    "the Barrow Deeps raid"
  ).raidId;
  const rostered = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, false)
      )
    );

  voters = rostered.map((row) => row.userId);
  items = await lootItemsOf(quill);
});

describe("vote rules", () => {
  test("more than half is needed, and a vote fails once it cannot pass", () => {
    expect(votesNeeded(10)).toBe(6);
    expect(votesNeeded(11)).toBe(6);
    expect(tally(10, 6, 0).outcome).toBe("passed");
    expect(tally(10, 5, 4).outcome).toBe("open");
    expect(tally(10, 5, 5).outcome).toBe("failed");
    expect(tally(0, 0, 0).outcome).toBe("failed");
    expect(salePrice(0).ok).toBe(false);
    expect(salePrice(12.5).ok).toBe(false);
    expect(salePrice(500)).toEqual({ ok: true, gold: 500 });
  });
});

describe("selling an item", () => {
  test("only a leader proposes, with a real price", async () => {
    const item = must(items[0], "the first item");

    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
        {
          token: quill,
          body: { itemId: item.id, price: 500 },
        }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
        {
          token: vexa,
          body: { itemId: item.id, price: 0 },
        }
      )
    ).toBe(400);
    expect(
      await statusOf("GET", `/api/raids/${encodeURIComponent(raidId)}/sales`)
    ).toBe(401);
  });

  test("a proposal opens a vote, asks the raid, and can still be reserved", async () => {
    const item = must(
      items.find((i) => i.canUse && !i.reservedByMe && !i.hold),
      "an item to sell"
    );
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
      {
        token: vexa,
        body: { itemId: item.id, price: 500, note: "Nobody needs it" },
      }
    );

    expect(res.status).toBe(200);
    const sale = must(await saleOf(quill, item.id), "the sale");

    expect(sale).toMatchObject({
      status: "voting",
      price: 500,
      proposedBy: "Vexa Duskmere",
      note: "Nobody needs it",
      voters: voters.length,
      canVote: true,
      myVote: null,
    });
    expect(sale.needed).toBe(Math.floor(voters.length / 2) + 1);
    expect(sale.yes).toBe(1); // the proposer, who is in the raid
    const asked = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.kind, "sale-vote"),
          eq(schema.outbox.raidId, raidId)
        )
      );

    expect(asked.length).toBe(voters.length - 1);
    // a second proposal for the same item is refused while one stands
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
        {
          token: vexa,
          body: { itemId: item.id, price: 400 },
        }
      )
    ).toBe(409);
    // loot shows it on the item
    const lootItems = await lootItemsOf(quill);
    const loot = lootItems.find((i) => i.id === item.id);

    expect(loot?.sale?.price).toBe(500);
  });

  test("a majority puts it up for sale, frees reserves and blocks new ones", async () => {
    const item = must(
      items.find((i) => i.canUse && !i.reservedByMe && !i.hold),
      "an item to sell"
    );
    const before = must(await saleOf(quill, item.id), "the sale");
    // Quill reserves it while the vote is open
    const reserved = await call(
      "POST",
      `/api/raids/${encodeURIComponent(raidId)}/reserves`,
      {
        token: quill,
        body: { itemId: item.id },
      }
    );
    const hadReserve = reserved.status === 200;

    expect(
      await statusOf(
        "POST",
        `/api/sales/${encodeURIComponent(before.id)}/vote`,
        {
          token: quill,
          body: { yes: true },
        }
      )
    ).toBe(200);
    expect(must(await saleOf(quill, item.id), "the sale").myVote).toBe(true);
    const vexaId = await userIdNamed("Vexa");
    const quillId = await userIdNamed("Quill");
    let status = "voting";

    for (const u of voters.filter((x) => x !== vexaId && x !== quillId)) {
      if (status !== "voting") {
        break;
      }

      const result = await voteOnSale(before.id, u, true);

      status = result.status;
    }

    expect(status).toBe("for_sale");
    const after = must(await saleOf(quill, item.id), "the sale");

    expect(after.status).toBe("for_sale");
    expect(after.yes).toBe(after.needed);
    expect(after.canVote).toBe(false);

    if (hadReserve) {
      const mine = await lootPicksOf(quill);

      expect(mine).not.toContain(item.id);
    }

    const again = await call(
      "POST",
      `/api/raids/${encodeURIComponent(raidId)}/reserves`,
      {
        token: quill,
        body: { itemId: item.id },
      }
    );

    expect(again.status).toBe(409);
    expect(JSON.stringify(again.body)).toContain("For sale");
    expect(
      await statusOf(
        "POST",
        `/api/sales/${encodeURIComponent(before.id)}/vote`,
        {
          token: quill,
          body: { yes: false },
        }
      )
    ).toBe(409);
    const told = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.kind, "sale-decided"),
          eq(schema.outbox.raidId, raidId)
        )
      );

    expect(told.length).toBeGreaterThanOrEqual(voters.length);
    // a held item and an item for sale exclude each other
    const quillChar = bodyOf(
      ME_BODY,
      await call("GET", "/api/me", { token: quill })
    ).character.id;

    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/holds`,
        {
          token: vexa,
          body: { itemId: item.id, characterId: quillChar },
        }
      )
    ).toBe(409);
  });

  test("the first member to claim it buys it and is in the raid; the leader can clear the buyer and mark it sold", async () => {
    const sale = must(
      bodyOf(
        SALE_LIST_RESPONSE,
        await call("GET", `/api/raids/${encodeURIComponent(raidId)}/sales`, {
          token: quill,
        })
      ).find((x) => x.status === "for_sale"),
      "an item for sale"
    );

    expect(
      await statusOf("POST", `/api/sales/${encodeURIComponent(sale.id)}/buy`, {
        token: quill,
      })
    ).toBe(200);
    const bought = await saleOf(quill, sale.itemId);

    expect(must(bought, "the sale").buyer?.name).toBe("Quill");
    expect(
      await statusOf("POST", `/api/sales/${encodeURIComponent(sale.id)}/buy`, {
        token: vexa,
      })
    ).toBe(409);
    const [spot] = await db()
      .select()
      .from(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          eq(
            schema.raidRoster.characterId,
            must(must(bought, "the sale").buyer, "the buyer").characterId
          )
        )
      );

    expect(spot).toMatchObject({ benched: false, pinned: "in" });
    expect(
      await statusOf(
        "DELETE",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales/${encodeURIComponent(sale.id)}/buyer`,
        { token: quill }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "DELETE",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales/${encodeURIComponent(sale.id)}/buyer`,
        { token: vexa }
      )
    ).toBe(200);
    expect(must(await saleOf(quill, sale.itemId), "the sale").buyer).toBeNull();
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales/${encodeURIComponent(sale.id)}/sold`,
        {
          token: vexa,
        }
      )
    ).toBe(409);
    await call("POST", `/api/sales/${encodeURIComponent(sale.id)}/buy`, {
      token: quill,
    });
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales/${encodeURIComponent(sale.id)}/sold`,
        {
          token: vexa,
        }
      )
    ).toBe(200);
    expect(must(await saleOf(quill, sale.itemId), "the sale").status).toBe(
      "sold"
    );
  });

  test("a vote that cannot pass is rejected, and the item can be proposed again", async () => {
    const item = must(items.filter((i) => !i.hold)[5], "a sixth item");
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
      {
        token: vexa,
        body: { itemId: item.id, price: 50 },
      }
    );

    expect(res.status).toBe(200);
    const { saleId } = bodyOf(PROPOSE_RESPONSE, res);
    const vexaId = await userIdNamed("Vexa");
    let status = "voting";

    for (const u of voters.filter((x) => x !== vexaId)) {
      if (status !== "voting") {
        break;
      }

      const result = await voteOnSale(saleId, u, false);

      status = result.status;
    }

    expect(status).toBe("rejected");
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales`,
        {
          token: vexa,
          body: { itemId: item.id, price: 60 },
        }
      )
    ).toBe(200);
    expect(must(await saleOf(quill, item.id), "the sale").price).toBe(60);
    // a leader takes it off sale again
    const sale = must(await saleOf(quill, item.id), "the sale");

    expect(
      await statusOf(
        "DELETE",
        `/api/lead/raids/${encodeURIComponent(raidId)}/sales/${encodeURIComponent(sale.id)}`,
        {
          token: vexa,
        }
      )
    ).toBe(200);
    expect(await saleOf(quill, item.id)).toBeUndefined();
  });
});
