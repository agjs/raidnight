import { describe, expect, test } from "bun:test";
import { siteLinks } from "../../../src/bot/core/links";
import { raidAnnounced } from "../../../src/bot/messages/raids";

const site = "https://planner.example";

const BARROW_NAME = "Barrow Deeps";

describe("links", () => {
  test("site links point at the web app's real routes", () => {
    expect(siteLinks.raid(site, "7")).toBe(`${site}/raid/7`);
    expect(siteLinks.loot(site, "7")).toBe(`${site}/raid/7/loot`);
    expect(siteLinks.yourPage(site)).toBe(`${site}/me`);
    const m = raidAnnounced({
      raidId: "7",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      status: "proposed",
      standing: "in",
      site,
    });

    expect(
      m.rows.flat().flatMap((b) => (b.kind === "link" ? [b.url] : []))
    ).toEqual([`${site}/raid/7`]);
  });
});
