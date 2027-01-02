import { beforeAll, describe, expect, test } from "bun:test";
import {
  askToJoin,
  closeCommunity,
  communitiesOf,
  communityPage,
  createCommunity,
  listedCommunities,
  reviewCommunity,
  updateCommunity,
} from "../../../src/api/communities";
import { db, eq, schema } from "../../helpers/db";
import { nowMs } from "../../../src/lib/time/now";
import { must } from "../../helpers/must";
import { seedCommunityFixtures, userIdOf } from "./communities.test-helpers";

const OWLS_SLUG = "night-owls";

let quillId = "";

async function owlsRowOf() {
  const [owls] = await db()
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.slug, OWLS_SLUG));

  return must(owls, "Night Owls");
}

beforeAll(async () => {
  await seedCommunityFixtures();
  quillId = await userIdOf("Quill");
  // a listed community the platform's owner has approved
  const owls = await createCommunity(quillId, "Night Owls");

  await updateCommunity(owls.id, { listed: true });
  await reviewCommunity(owls.id, true);
});

describe("an admin edits the community", () => {
  test("an admin edits the page; only Discord invite links are taken; an unlisted community is hidden", async () => {
    const owlsRow = await owlsRowOf();
    const vexaId = await userIdOf("Vexa");

    await updateCommunity(owlsRow.id, {
      about: "Late raids.",
      discordUrl: "https://discord.gg/owls123",
    });
    // the page text changed, so it waits for review again and outsiders cannot see it
    await expect(communityPage(OWLS_SLUG, vexaId)).rejects.toThrow(
      "no such community"
    );
    const waiting = await communityPage(OWLS_SLUG, quillId);

    expect(waiting.publicState).toBe("waiting");
    await reviewCommunity(owlsRow.id, true);
    await expect(
      updateCommunity(owlsRow.id, {
        discordUrl: "https://evil.example/discord",
      })
    ).rejects.toThrow("Discord invite link");
    // the in-game invite: a Blizzard link or a code, shown to members only
    await updateCommunity(owlsRow.id, {
      gameInvite: "https://blizzard.com/invite/AbC123",
    });
    await expect(
      updateCommunity(owlsRow.id, {
        gameInvite: "https://evil.example/invite/x",
      })
    ).rejects.toThrow("invite link the game gives you");
    await expect(
      updateCommunity(owlsRow.id, { gameInvite: "<b>hi</b>" })
    ).rejects.toThrow("invite link the game gives you");
    const quillSees = await communityPage(OWLS_SLUG, quillId);

    expect(quillSees.gameInvite).toBe("https://blizzard.com/invite/AbC123");
    const vexaSees = await communityPage(OWLS_SLUG, vexaId);

    expect(vexaSees.gameInvite).toBeNull();
    await updateCommunity(owlsRow.id, { gameInvite: "OWLS-2026" });
    const quillAgain = await communityPage(OWLS_SLUG, quillId);

    expect(quillAgain.gameInvite).toBe("OWLS-2026");
    const vexaAbout = await communityPage(OWLS_SLUG, vexaId);

    expect(vexaAbout.about).toBe("Late raids.");
    // the in-game invite is for members only, so changing it needs no review
    await updateCommunity(owlsRow.id, { gameInvite: "OWLS-2027" });
    const approved = await communityPage(OWLS_SLUG, vexaId);

    expect(approved.publicState).toBe("public");
    await updateCommunity(owlsRow.id, { listed: false });
    const listed = await listedCommunities(vexaId);

    expect(listed.some((community) => community.slug === OWLS_SLUG)).toBe(
      false
    );
    await expect(communityPage(OWLS_SLUG, vexaId)).rejects.toThrow(
      "no such community"
    );
    await expect(
      askToJoin(OWLS_SLUG, { id: vexaId, displayName: "Vexa" }, {})
    ).rejects.toThrow("no such community");
    // removes the communities Quill started, so the next test starts from a clean list
    await db()
      .delete(schema.communities)
      .where(eq(schema.communities.createdByUserId, quillId));
  });
});

describe("the description with its formatting", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "We raid ", marks: [{ type: "bold" }] },
          { type: "text", text: "late." },
        ],
      },
    ],
  };

  test("it is cleaned and kept with its plain text; saving it unchanged needs no new review", async () => {
    const made = await createCommunity(quillId, "Bold Words");

    await updateCommunity(made.id, {
      listed: true,
      aboutDoc: {
        ...doc,
        content: [...doc.content, { type: "image", attrs: { src: "x" } }],
      },
    });
    await reviewCommunity(made.id, true);
    await updateCommunity(made.id, { aboutDoc: doc });
    const page = await communityPage("bold-words", null);

    expect(page).toMatchObject({
      about: "We raid late.",
      aboutDoc: doc,
      publicState: "public",
    });
    // only the formatting differs: still a change outsiders would read
    await updateCommunity(made.id, { about: "We raid late." });
    await expect(communityPage("bold-words", null)).rejects.toThrow(
      "no such community"
    );
    await expect(
      updateCommunity(made.id, { aboutDoc: "<p>hi</p>" })
    ).rejects.toThrow("not a text document");
    await updateCommunity(made.id, { aboutDoc: null });
    const emptied = await communityPage("bold-words", quillId);

    expect(emptied).toMatchObject({ about: null, aboutDoc: null });
  });
});

describe("renaming and closing a community", () => {
  test("a new name moves the address; closing needs no planned raids and frees the name", async () => {
    const mendraId = await userIdOf("Mendra");
    const made = await createCommunity(mendraId, "Typo Houndss");

    expect(made.slug).toBe("typo-houndss");
    const renamed = await updateCommunity(made.id, { name: "Typo Hounds" });

    expect(renamed).toMatchObject({ slug: "typo-hounds", name: "Typo Hounds" });
    // the same name again changes nothing; a name another open community has is refused
    const same = await updateCommunity(made.id, { name: "Typo Hounds" });

    expect(same.slug).toBe("typo-hounds");
    await expect(
      updateCommunity(made.id, { name: "The Late Shift" })
    ).rejects.toThrow("already exists");
    await expect(updateCommunity(made.id, { name: "x" })).rejects.toThrow(
      "at least"
    );
    // a planned raid blocks closing
    const inserted = await db()
      .insert(schema.scheduledRaids)
      .values({
        communityId: made.id,
        raidKey: "onyxias-lair",
        startsAt: new Date(nowMs() + 5 * 86_400_000),
        lengthHours: 2,
        status: "confirmed",
        leaderUserId: mendraId,
        options: 1,
      })
      .returning({ id: schema.scheduledRaids.id });
    const raid = must(inserted[0], "the planned raid");

    await expect(closeCommunity(made.id)).rejects.toThrow(
      "planned raids first"
    );
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "cancelled" })
      .where(eq(schema.scheduledRaids.id, raid.id));
    await closeCommunity(made.id);
    const mendrasCommunities = await communitiesOf(mendraId);

    expect(
      mendrasCommunities.some((community) => community.id === made.id)
    ).toBe(false);
    // the name and the address can be used again
    const again = await createCommunity(mendraId, "Typo Hounds");

    expect(again.slug).toBe("typo-hounds");
    await closeCommunity(again.id);
  });
});
