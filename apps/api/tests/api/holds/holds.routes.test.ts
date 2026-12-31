import { beforeAll, describe, expect, test } from "bun:test";
import { compose } from "../../../src/bot/compose/compose";
import { type IOutboxRow } from "../../../src/bot/compose/compose.types";
import { siteLinks } from "../../../src/bot/core/links";
import { raidsList, reservesReply } from "../../../src/bot/messages/commands";
import { raidAnnounced } from "../../../src/bot/messages/raids";
import { spotOffer } from "../../../src/bot/messages/spots";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  ne,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { holdLine } from "../../../src/lib/holds/holds";
import { must } from "../../helpers/must";

interface IRes {
  status: number;
  body: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// The value at a path in a response body; missing parts read as undefined.
function pathOf(body: unknown, ...keys: string[]): unknown {
  return keys.reduce<unknown>(
    (current, key) => (isRecord(current) ? current[key] : undefined),
    body
  );
}

function listOf(value: unknown): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error("expected a list in the response");
  }

  return value;
}

function textOf(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new Error(`expected ${label} to be text`);
  }

  return value;
}

async function call(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<IRes> {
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

  try {
    return { status: res.status, body: JSON.parse(text) };
  } catch {
    return { status: res.status, body: text };
  }
}

async function statusOf(request: Promise<IRes>): Promise<number> {
  const res = await request;

  return res.status;
}

async function bodyOf(request: Promise<IRes>): Promise<unknown> {
  const res = await request;

  return res.body;
}

async function tokenFor(name: string): Promise<string> {
  const users = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const user = must(users.at(0), `the user ${name}`);
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    })
  );
  const m = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  if (!m) {
    throw new Error(`no session for ${name}`);
  }

  return requireAt(must(m, "m"), 1, "the captured value");
}

const SITE = "x";
const RAID_NAME = "Barrow Deeps";

let quill: string;
let mendra: string;
let vexa: string;
let brakk: string;

let barrow = "";

// Character ids by first name, as the lead's player list reports them.
let ids: Record<string, string | undefined> = {};

let reserved: {
  itemId: number;
  characterId: string;
  userId: string;
  itemName: string;
};

let lootItem: { id: number; name: string };

let otherRaidItem: number;

function idOf(name: string): string {
  return must(ids[name], `the character ${name}`);
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  mendra = await tokenFor("Mendra");
  vexa = await tokenFor("Vexa");
  brakk = await tokenFor("Brakk");
  const cal = await call("GET", "/api/calendar", { token: quill });
  const confirmed = listOf(cal.body).find(
    (entry) =>
      pathOf(entry, "key") === "barrow-deeps" &&
      pathOf(entry, "status") === "confirmed"
  );

  barrow = textOf(pathOf(confirmed, "raidId"), "the raid id");
  const players = listOf(
    await bodyOf(call("GET", "/api/lead/players", { token: vexa }))
  );

  ids = Object.fromEntries(
    players.map((player) => [
      textOf(pathOf(player, "name"), "a player name"),
      textOf(pathOf(player, "characterId"), "a character id"),
    ])
  );
  const picks = await db()
    .select({
      itemId: schema.softReserves.itemId,
      characterId: schema.softReserves.characterId,
      userId: schema.characters.userId,
      itemName: schema.items.name,
    })
    .from(schema.softReserves)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.softReserves.characterId)
    )
    .innerJoin(schema.items, eq(schema.items.id, schema.softReserves.itemId))
    .where(eq(schema.softReserves.raidId, barrow))
    .limit(1);

  reserved = must(picks.at(0), "a soft reserve on the raid");
  const loot = await call(
    "GET",
    `/api/raids/${encodeURIComponent(barrow)}/loot`,
    { token: quill }
  );
  const items = listOf(pathOf(loot.body, "items"));
  const otherItem =
    items.find((item) => pathOf(item, "id") !== reserved.itemId) ??
    must(items.at(0), "a loot item");

  lootItem = {
    id: Number(pathOf(otherItem, "id")),
    name: textOf(pathOf(otherItem, "name"), "an item name"),
  };
  const others = await db()
    .select({ id: schema.items.id })
    .from(schema.bossDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(ne(schema.bosses.raidKey, "barrow-deeps"))
    .limit(1);

  otherRaidItem = must(others.at(0), "an item from another raid").id;
});

const holdsOn = async () =>
  bodyOf(
    call("GET", `/api/raids/${encodeURIComponent(barrow)}/holds`, {
      token: quill,
    })
  );

const setHold = (body: unknown, token = vexa) =>
  call("POST", `/api/lead/raids/${encodeURIComponent(barrow)}/holds`, {
    token,
    body,
  });

const removeHold = (itemId: number, token = vexa) =>
  call(
    "DELETE",
    `/api/lead/raids/${encodeURIComponent(barrow)}/holds/${encodeURIComponent(itemId)}`,
    { token }
  );

const outboxFor = (userId: string, kind: string) =>
  db()
    .select()
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.userId, userId),
        eq(schema.outbox.kind, kind),
        eq(schema.outbox.raidId, barrow)
      )
    );

describe("who may read and set holds", () => {
  test("anyone signed in can read a raid's holds; a stranger cannot", async () => {
    expect(
      await statusOf(
        call("GET", `/api/raids/${encodeURIComponent(barrow)}/holds`, {
          token: quill,
        })
      )
    ).toBe(200);
    expect(
      await statusOf(
        call("GET", `/api/raids/${encodeURIComponent(barrow)}/holds`)
      )
    ).toBe(401);
  });

  test("a member and a helper cannot set or remove a hold", async () => {
    expect(
      await statusOf(
        setHold({ itemId: lootItem.id, characterId: idOf("Quill") }, quill)
      )
    ).toBe(403);
    expect(
      await statusOf(
        setHold({ itemId: lootItem.id, characterId: idOf("Quill") }, mendra)
      )
    ).toBe(403);
    expect(await statusOf(removeHold(lootItem.id, quill))).toBe(403);
  });

  test("a leader and an admin can set a hold", async () => {
    const r = await setHold(
      {
        itemId: lootItem.id,
        characterId: idOf("Quill"),
        reason: "for the tank",
      },
      vexa
    );

    expect(r.status).toBe(200);
    expect(await statusOf(removeHold(lootItem.id))).toBe(200);
    const a = await setHold(
      { itemId: lootItem.id, characterId: idOf("Quill") },
      brakk
    );

    expect(a.status).toBe(200);
    expect(await statusOf(removeHold(lootItem.id, brakk))).toBe(200);
  });
});

describe("what is not gear, and the trash, can be held", () => {
  const SHARD = 277172;
  const TRASH_PLANS = 279308;

  test("a leader holds a quest item and a trash drop, and both read as held", async () => {
    for (const itemId of [SHARD, TRASH_PLANS]) {
      expect(
        await statusOf(
          setHold({
            itemId,
            characterId: idOf("Quill"),
            reason: "collects them",
          })
        )
      ).toBe(200);
    }

    const held = listOf(await holdsOn()).map((hold) => pathOf(hold, "itemId"));

    expect(held).toContain(SHARD);
    expect(held).toContain(TRASH_PLANS);
    const loot = await call(
      "GET",
      `/api/raids/${encodeURIComponent(barrow)}/loot`,
      { token: quill }
    );
    const plans = listOf(pathOf(loot.body, "items")).find(
      (item) => pathOf(item, "id") === TRASH_PLANS
    );

    expect(pathOf(plans, "bossName")).toBe("Trash");
    expect(pathOf(plans, "hold", "reason")).toBe("collects them");

    for (const itemId of [SHARD, TRASH_PLANS]) {
      expect(await statusOf(removeHold(itemId))).toBe(200);
    }
  });
});

describe("what a hold may name", () => {
  test("an item that does not drop in this raid is a 400", async () => {
    expect(
      await statusOf(
        setHold({ itemId: otherRaidItem, characterId: idOf("Quill") }, vexa)
      )
    ).toBe(400);
  });

  test("a player with no character is a 400", async () => {
    expect(
      await statusOf(
        setHold(
          {
            itemId: lootItem.id,
            characterId: "00000000-0000-4000-8000-000000000000",
          },
          vexa
        )
      )
    ).toBe(400);
  });

  test("a reason over 120 characters is a 400", async () => {
    expect(
      await statusOf(
        setHold(
          {
            itemId: lootItem.id,
            characterId: idOf("Quill"),
            reason: "x".repeat(121),
          },
          vexa
        )
      )
    ).toBe(400);
  });

  test("one hold per item: a second hold on the same item is a 409, and removing nothing is a 404", async () => {
    expect(
      await statusOf(
        setHold({ itemId: lootItem.id, characterId: idOf("Quill") }, vexa)
      )
    ).toBe(200);
    expect(
      await statusOf(
        setHold(
          { itemId: lootItem.id, characterId: ids.Nyx ?? idOf("Mendra") },
          vexa
        )
      )
    ).toBe(409);
    expect(await statusOf(removeHold(lootItem.id))).toBe(200);
    expect(await statusOf(removeHold(lootItem.id))).toBe(404);
  });
});

describe("a held item cannot be soft-reserved, and the picks on it are freed", () => {
  test("setting the hold frees the soft reserves on the item and tells each player whose pick was freed", async () => {
    const before = await db()
      .select()
      .from(schema.softReserves)
      .where(
        and(
          eq(schema.softReserves.raidId, barrow),
          eq(schema.softReserves.itemId, reserved.itemId)
        )
      );

    expect(before.length).toBeGreaterThan(0);
    const r = await setHold(
      {
        itemId: reserved.itemId,
        characterId: idOf("Quill"),
        reason: "tier piece",
      },
      vexa
    );

    expect(r.status).toBe(200);
    expect(pathOf(r.body, "freed")).toEqual(before.length);
    const after = await db()
      .select()
      .from(schema.softReserves)
      .where(
        and(
          eq(schema.softReserves.raidId, barrow),
          eq(schema.softReserves.itemId, reserved.itemId)
        )
      );

    expect(after.length).toBe(0);
    const notes = await outboxFor(reserved.userId, "item-held");
    const note = must(notes.at(0), "the freed-pick notice");

    expect(notes.length).toBe(1);
    expect(note.text).toContain(`${reserved.itemName} in`);
    expect(note.text).toContain("held for Quill");
    expect(note.text).toContain("Your soft reserve on it was freed");
    expect(note.payload).toMatchObject({
      itemName: reserved.itemName,
      heldFor: "Quill",
      setBy: "Vexa Duskmere",
      reason: "tier piece",
      freed: true,
    });
  });

  test("a member cannot soft-reserve a held item, with a clear reason", async () => {
    const r = await call(
      "POST",
      `/api/raids/${encodeURIComponent(barrow)}/reserves`,
      {
        token: mendra,
        body: { itemId: reserved.itemId },
      }
    );

    expect(r.status).toBe(409);
    const message =
      pathOf(r.body, "error") ??
      pathOf(r.body, "message") ??
      JSON.stringify(r.body);

    expect(message).toContain("Held for Quill");
  });

  test("the raid page, the loot page and the calendar all show the hold", async () => {
    const raid = await call("GET", `/api/raids/${encodeURIComponent(barrow)}`, {
      token: quill,
    });
    const holds = listOf(pathOf(raid.body, "holds"));

    expect(holds.map((hold) => pathOf(hold, "itemId"))).toEqual([
      reserved.itemId,
    ]);
    expect(holds.at(0)).toMatchObject({
      heldFor: "Quill",
      setBy: "Vexa Duskmere",
      reason: "tier piece",
    });
    const loot = await call(
      "GET",
      `/api/raids/${encodeURIComponent(barrow)}/loot`,
      {
        token: quill,
      }
    );
    const items = listOf(pathOf(loot.body, "items"));
    const held = items.find((item) => pathOf(item, "id") === reserved.itemId);

    expect(pathOf(held, "hold")).toMatchObject({ heldFor: "Quill" });
    expect(
      pathOf(
        items.find((item) => pathOf(item, "id") === lootItem.id),
        "hold"
      )
    ).toBeNull();
    const cal = await call("GET", "/api/calendar", { token: quill });
    const row = listOf(cal.body).find(
      (entry) => pathOf(entry, "raidId") === barrow
    );

    expect(pathOf(row, "heldCount")).toEqual(1);
    expect(pathOf(row, "held")).toEqual([
      { item: reserved.itemName, heldFor: "Quill" },
    ]);
  });

  test("a confirmed raid tells every signed or rostered player once, and the decisions record it", async () => {
    const changes = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, barrow),
          eq(schema.outbox.kind, "item-hold-changed")
        )
      );
    const rows = changes.filter(
      (row) =>
        pathOf(row.payload, "itemName") === reserved.itemName &&
        pathOf(row.payload, "action") === "set"
    );

    expect(rows.length).toBeGreaterThan(0);
    // the players who lost a pick were already told by item-held, so they get no second notice
    const freedNotices = await outboxFor(reserved.userId, "item-held");
    const freedUsers = new Set(freedNotices.map((row) => row.userId));

    expect(freedUsers.has(reserved.userId)).toBe(true);
    expect(rows.some((row) => row.userId === reserved.userId)).toBe(false);
    expect(new Set(rows.map((row) => row.userId)).size).toBe(rows.length);
    const decided = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, barrow),
          eq(schema.decisions.kind, "hold")
        )
      );

    expect(
      decided.some((entry) => entry.subjectCharacterId === idOf("Quill"))
    ).toBe(true);
    expect(
      decided.some((entry) => entry.subjectCharacterId === reserved.characterId)
    ).toBe(true);
  });

  test("removing the hold tells the raid and records the removal; the item is free again", async () => {
    const r = await removeHold(reserved.itemId);

    expect(r.status).toBe(200);
    const rows = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, barrow),
          eq(schema.outbox.kind, "item-hold-changed")
        )
      );

    expect(
      rows.some((row) => pathOf(row.payload, "action") === "removed")
    ).toBe(true);
    expect(listOf(await holdsOn())).toHaveLength(0);
    // without the hold, any refusal is about the player, not the item
    const again = await call(
      "POST",
      `/api/raids/${encodeURIComponent(barrow)}/reserves`,
      {
        token: mendra,
        body: { itemId: reserved.itemId },
      }
    );

    expect(JSON.stringify(again.body)).not.toContain("Held for");
    await call(
      "DELETE",
      `/api/raids/${encodeURIComponent(barrow)}/reserves/${encodeURIComponent(reserved.itemId)}`,
      {
        token: mendra,
      }
    );
  });
});

describe("after the raid starts, holds are frozen", () => {
  test("no hold can be set or removed once the start time has passed", async () => {
    const raids = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow));
    const original = must(raids.at(0), "the raid");
    const hold = await setHold(
      { itemId: lootItem.id, characterId: idOf("Quill") },
      vexa
    );

    expect(hold.status).toBe(200);
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(Date.now() - 60_000), reservesLock: "open" })
      .where(eq(schema.scheduledRaids.id, barrow));

    try {
      expect(
        await statusOf(
          setHold({ itemId: lootItem.id, characterId: idOf("Mendra") }, vexa)
        )
      ).toBe(400);
      expect(await statusOf(removeHold(lootItem.id))).toBe(400);
      expect(listOf(await holdsOn()).length).toBe(1);
    } finally {
      await db()
        .update(schema.scheduledRaids)
        .set({ startsAt: original.startsAt, reservesLock: null })
        .where(eq(schema.scheduledRaids.id, barrow));
      await removeHold(lootItem.id);
    }
  });
});

describe("what the bot says about holds", () => {
  const row = (
    kind: string,
    payload: Record<string, unknown>,
    raidId: string | null = barrow
  ): IOutboxRow => ({
    id: "1",
    userId: "1",
    kind,
    text: "fallback",
    raidId,
    payload,
    attempts: 0,
  });
  const player = {
    id: "1",
    discordId: "d",
    displayName: "Quill",
    timeZone: "UTC",
    messagesOff: false,
    role: "member" as const,
    character: null,
    memberships: [],
  };
  const facts = {
    itemName: "Sunfury Girdle",
    heldFor: "Nyx",
    setBy: "Vexa Duskmere",
    reason: "tier",
    raidName: RAID_NAME,
    raidId: barrow,
  };

  test("a freed pick is told in words, with the raid's name", async () => {
    const out = await compose(
      row("item-held", { ...facts, freed: true }),
      "https://x.test",
      Date.now(),
      player
    );

    expect("message" in out && out.message.content).toContain(
      "Held: Sunfury Girdle for Nyx"
    );
    expect("message" in out && out.message.content).toContain("Reason: tier");
  });

  test("a set or removed hold on a confirmed raid is one notice each", async () => {
    const set = await compose(
      row("item-hold-changed", { ...facts, action: "set" }),
      "https://x.test",
      Date.now(),
      player
    );
    const removed = await compose(
      row("item-hold-changed", { ...facts, action: "removed" }),
      "https://x.test",
      Date.now(),
      player
    );

    expect("message" in set && set.message.content).toContain(
      "Held: Sunfury Girdle for Nyx"
    );
    expect("message" in removed && removed.message.content).toContain(
      "the hold on **Sunfury Girdle** (for Nyx) is removed"
    );
  });

  test("the announcement, the spot offer, /raids and /reserves each carry one held line", () => {
    const line = holdLine("Sunfury Girdle", "Nyx");
    const a = raidAnnounced({
      raidId: "1",
      name: RAID_NAME,
      startsAt: 0,
      status: "confirmed",
      standing: "in",
      site: SITE,
      held: [line],
    });

    expect(a.content).toContain(line);
    const offer = spotOffer({
      raidId: "1",
      name: RAID_NAME,
      startsAt: 0,
      site: SITE,
      plan: { role: "Healer", play: [], sit: [] },
      held: [line],
    });

    expect(offer.content).toContain(line);
    const list = raidsList(
      [
        {
          raidId: "1",
          name: RAID_NAME,
          startsAt: 0,
          standing: "in",
          counted: true,
          held: [line],
        },
      ],
      SITE
    );

    expect(list.content).toContain(line);
    const res = reservesReply({
      raidId: "1",
      name: RAID_NAME,
      picks: [],
      limit: 2,
      locked: false,
      site: SITE,
      held: [line],
    });

    expect(res.content).toContain(line);
    expect(
      raidAnnounced({
        raidId: "1",
        name: "B",
        startsAt: 0,
        status: "proposed",
        standing: "busy",
        site: SITE,
      }).content
    ).not.toContain("Held");
    expect(siteLinks.raid("x", "1")).toBeTruthy();
  });
});
