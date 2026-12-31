import { beforeAll, describe, expect, test } from "bun:test";
import {
  communitiesOf,
  communitiesToReview,
  createCommunity,
  decideJoinRequest,
  reviewCommunity,
  updateCommunity,
} from "../../../src/api/communities";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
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
