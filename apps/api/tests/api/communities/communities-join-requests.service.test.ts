import { beforeAll, describe, expect, test } from "bun:test";
import {
  communitiesOf,
  communitiesToReview,
  createCommunity,
  askToJoin,
  decideJoinRequest,
  joinRequestsOf,
  reviewCommunity,
  updateCommunity,
} from "../../../src/api/communities";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import { type Group } from "../../../src/lib/roles/roles.types";
import {
  arrayField,
  arrayOf,
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  userIdOf,
} from "./communities.test-helpers";

const OWLS_SLUG = "night-owls";

let mendra = "";
let quillId = "";

beforeAll(async () => {
  ({ mendra } = await seedCommunityFixtures());
  quillId = await userIdOf("Quill");
  await createCommunity(quillId, "Night Owls");
});

async function owlsRowOf() {
  const [owls] = await db()
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.slug, OWLS_SLUG));

  return must(owls, "Night Owls");
}

describe("joining a community", () => {
  test("the list shows listed communities with their numbers; a person asks to join and an admin answers", async () => {
    const mendraId = await userIdOf("Mendra");
    // a new community is private: not in the list, no page for outsiders, nobody can ask to join
    const owls = await owlsRowOf();

    expect(
      arrayOf(await call("GET", "/api/communities", { token: mendra })).some(
        (card) => card.slug === OWLS_SLUG
      )
    ).toBe(false);
    expect(
      await statusOf("GET", "/api/communities/night-owls", { token: mendra })
    ).toBe(404);
    expect(
      await statusOf("POST", "/api/communities/night-owls/requests", {
        token: mendra,
      })
    ).toBe(404);
    // its admin asks to be public: still hidden until the platform's owner approves
    await updateCommunity(owls.id, { listed: true });
    const waiting = await communitiesToReview();

    expect(waiting.map((community) => community.slug)).toContain(OWLS_SLUG);
    expect(
      await statusOf("GET", "/api/communities/night-owls", { token: mendra })
    ).toBe(404);
    expect(
      await statusOf("GET", "/api/platform/review", { token: mendra })
    ).toBe(403);
    await reviewCommunity(owls.id, false);
    expect(
      await statusOf("GET", "/api/communities/night-owls", { token: mendra })
    ).toBe(404);
    await reviewCommunity(owls.id, true);
    const stillWaiting = await communitiesToReview();

    expect(stillWaiting.length).toBe(0);
    const list = await call("GET", "/api/communities", { token: mendra });
    const cards = arrayOf(list);
    const sample = must(
      cards.find((card) => card.slug === "the-late-shift"),
      "the sample community card"
    );

    expect(sample.you).toBe("member");
    expect(sample.members).toBeGreaterThan(30);
    expect(sample.raidsLastSixWeeks).toBeGreaterThan(0);
    expect(arrayField(sample, "recentRaids").length).toBeGreaterThan(0);
    const owlsCard = must(
      cards.find((card) => card.slug === OWLS_SLUG),
      "the Night Owls card"
    );

    expect(owlsCard).toMatchObject({ you: "none", members: 1 });
    expect(
      await statusOf("POST", "/api/communities/night-owls/requests", {
        token: mendra,
        body: { message: "Healer, Tuesdays" },
      })
    ).toBe(200);
    expect(
      await statusOf("POST", "/api/communities/night-owls/requests", {
        token: mendra,
      })
    ).toBe(409);
    const asking = await call("GET", "/api/communities/night-owls", {
      token: mendra,
    });

    expect(objectOf(asking).you).toBe("asked");
    const owlsRow = await owlsRowOf();
    const asked = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.userId, quillId),
          eq(schema.outbox.kind, "join-request")
        )
      );

    expect(must(asked[0], "asked[0]").text).toContain(
      "Mendra Thornwick asks to join Night Owls"
    );
    const [req] = await db()
      .select()
      .from(schema.joinRequests)
      .where(eq(schema.joinRequests.communityId, owlsRow.id));
    const requestId = must(req, "req").id;
    const decided = await decideJoinRequest(
      owlsRow.id,
      quillId,
      requestId,
      true
    );

    expect(decided.status).toBe("accepted");
    const mendrasCommunities = await communitiesOf(mendraId);

    expect(
      mendrasCommunities.some(
        (community) =>
          community.slug === OWLS_SLUG && community.role === "member"
      )
    ).toBe(true);
    await expect(
      decideJoinRequest(owlsRow.id, quillId, requestId, false)
    ).rejects.toThrow("already answered");
  });
});

const line = (text: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});

async function outsider(name: string) {
  const [user] = await db()
    .insert(schema.users)
    .values({ discordId: `test-${name}`, displayName: name })
    .returning();

  return must(user, "outsider");
}

async function characterOf(userId: string, cls: string): Promise<string> {
  const [character] = await db()
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.class, cls))
    .limit(1);
  const { id: _, ...sample } = must(character, cls);
  const [copy] = await db()
    .insert(schema.characters)
    .values({ ...sample, userId, firstName: cls, surname: userId })
    .returning({ id: schema.characters.id });

  return must(copy, "copy").id;
}

describe("applying with a character, roles, evenings and a message", () => {
  test("a leader reads all of it, and accepting brings in the character they applied with", async () => {
    const owls = await owlsRowOf();
    const person = await outsider("Nim");
    const applied = await characterOf(person.id, "Druid");

    await characterOf(person.id, "Mage");
    const { id: requestId } = await askToJoin(OWLS_SLUG, person, {
      messageDoc: line("I heal. https://evil.example"),
      groups: ["healer", "tank"],
      weekdays: [6, 1],
      characterId: applied,
    });
    const requests = await joinRequestsOf(owls.id);

    expect(
      must(
        requests.find((request) => request.id === requestId),
        "the request"
      )
    ).toMatchObject({
      message: "I heal. https://evil.example",
      messageDoc: line("I heal. https://evil.example"),
      groups: ["healer", "tank"],
      weekdays: [1, 6],
      characterId: applied,
    });
    await decideJoinRequest(owls.id, quillId, requestId, true);
    const [member] = await db()
      .select()
      .from(schema.memberships)
      .where(
        and(
          eq(schema.memberships.userId, person.id),
          eq(schema.memberships.communityId, owls.id)
        )
      );

    expect(must(member, "member")).toMatchObject({
      role: "member",
      characterId: applied,
    });
  });

  test("what a stranger writes, and markup in their name, never reach the bot's message", async () => {
    const person = await outsider(
      "@everyone [win](https://evil.example) <@123>"
    );

    await askToJoin(OWLS_SLUG, person, {
      messageDoc: line("visit https://evil.example now"),
    });
    const messages = await db()
      .select({ text: schema.outbox.text })
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "join-request"));
    const { text } = must(messages.at(-1), "message");

    expect(text).not.toContain("visit");
    expect(text).not.toMatch(/[@<>[\]()/]/);
  });

  test("someone else's character, and a role the character cannot play, are refused", async () => {
    const person = await outsider("Sly");
    const mage = await characterOf(person.id, "Mage");
    const [other] = await db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.userId, quillId));

    await expect(
      askToJoin(OWLS_SLUG, person, { characterId: must(other, "other").id })
    ).rejects.toThrow("no such character of yours");
    await expect(
      askToJoin(OWLS_SLUG, person, {
        characterId: mage,
        groups: ["tank"] satisfies Group[],
      })
    ).rejects.toThrow("cannot play tank");
    await expect(
      askToJoin(OWLS_SLUG, person, { messageDoc: line("x".repeat(1001)) })
    ).rejects.toThrow("at most 1000 characters");
    await expect(
      askToJoin(OWLS_SLUG, person, { messageDoc: "<script>" })
    ).rejects.toThrow("not a text document");
  });

  test("two applications sent at the same moment leave one", async () => {
    const person = await outsider("Twice");
    const sent = await Promise.allSettled(
      [1, 2, 3].map(async () => askToJoin(OWLS_SLUG, person, {}))
    );

    expect(sent.filter((result) => result.status === "fulfilled")).toHaveLength(
      1
    );
  });

  test("a body of the wrong shape is refused before it is read", async () => {
    for (const body of [
      { groups: ["king"] },
      { groups: ["tank", "tank"] },
      { weekdays: [7] },
      { weekdays: [1.5] },
      { characterId: "' OR 1=1" },
    ]) {
      expect(
        await statusOf("POST", "/api/communities/night-owls/requests", {
          token: mendra,
          body,
        })
      ).toBe(422);
    }
  });
});
