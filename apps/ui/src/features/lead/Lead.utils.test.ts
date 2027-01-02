import { describe, expect, test } from "bun:test";

import type { ICatalogBody } from "@/lib/catalog/Catalog.types";
import type { IRaidDetailBody } from "@/lib/raid/Raid.types";

import { raidInfoFromCatalog } from "@/features/lead/Lead.utils";

const FILL = { signed: 0, playing: null, benched: 0, summary: "" };

const raid: IRaidDetailBody["raid"] = {
  id: "r1",
  key: "hyjal",
  name: "Mount Hyjal",
  size: 25,
  startsAt: "2020-03-04T19:00:00.000Z",
  lengthHours: 3,
  lengthKnown: false,
  status: "proposed",
  leader: "Aria",
  settledAt: null,
  canReopen: false,
  shortage: null,
  canCall: false,
  canSplit: false,
  signedUp: 0,
  teams: null,
  reserveLimit: 2,
  reservePerItem: 1,
  reservesLocked: false,
  reservesLockOverride: null,
  fill: FILL,
  night: { number: 1, earlier: null, later: null, canContinue: false }
};

const catalog: ICatalogBody["raids"] = [
  {
    key: "hyjal",
    name: "Mount Hyjal",
    size: 25,
    bosses: 5,
    guideUrl: "https://example.test/hyjal",
    requires: ["Attunement"]
  }
];

describe("raidInfoFromCatalog", () => {
  test("joins the raid with its catalog entry", () => {
    const info = raidInfoFromCatalog(raid, catalog);

    expect(info.name).toBe("Mount Hyjal");
    expect(info.status).toBe("proposed");
    expect(info.end).toBeNull();
    expect(info.leaderName).toBe("Aria");
    expect(info.guideUrl).toBe("https://example.test/hyjal");
    expect(info.requires).toEqual(["Attunement"]);
  });

  test("throws for a raid the catalog does not have", () => {
    expect(() => raidInfoFromCatalog(raid, [])).toThrow(
      "no catalog entry for hyjal"
    );
  });
});
