import { describe, expect, test } from "bun:test";

import type { IPlayerProfile } from "@/lib/character/Character.types";
import type { IMember } from "@/lib/community/Community.types";
import type { ISpec } from "@/lib/game/Game.types";

import { COPY } from "@/features/lead/components/Players/Players.constants";
import {
  avatarUrlOf,
  buildEntries,
  filterLabel,
  gearTextOf,
  matchesFilter,
  matchesSearch,
  pinTextOf,
  playsTextOf,
  realNameOf,
  recordOf,
  roleLineOf,
  sortByRoleThenName,
  specNameOf,
  toRowView,
  toneOf,
  visibleEntries
} from "@/features/lead/components/Players/Players.utils";

const specs: ISpec[] = [
  { id: "mage/fire", cls: "Mage", name: "Fire", role: "ranged" },
  { id: "warrior/protection", cls: "Warrior", name: "Prot", role: "tank" }
];

const mage: IPlayerProfile = {
  characterId: "m",
  userId: "u1",
  name: "Zed",
  surname: "Oak",
  cls: "Mage",
  spec: "mage/fire",
  secondSpec: null,
  region: "EU",
  faction: "Horde",
  memberSince: null,
  attended: null,
  cover: "a",
  realName: null,
  about: null,
  professions: [],
  armoryUrl: ""
};

const tank: IPlayerProfile = {
  ...mage,
  characterId: "t",
  name: "Bo",
  cls: "Warrior",
  spec: "warrior/protection"
};

const member: IMember = {
  id: "m",
  userId: "u1",
  name: "Zed",
  cls: "Mage",
  attended: 3,
  of: 4,
  noShows: 1,
  benched: 2,
  gear: 1234,
  standing: "Core",
  role: "Member",
  pin: null
};

const entries = buildEntries([mage, tank], [member], specs);
const onOpen = (): void => undefined;

describe("specNameOf", () => {
  test("is empty for an unknown spec", () => {
    expect(specNameOf(specs, "mage/fire")).toBe("Fire");
    expect(specNameOf(specs, "")).toBe("");
  });
});

describe("sortByRoleThenName", () => {
  test("orders by role, then name, without changing the input", () => {
    const input = [mage, { ...mage, characterId: "a", name: "Ada" }, tank];

    expect(sortByRoleThenName(input).map((player) => player.name)).toEqual([
      "Bo",
      "Ada",
      "Zed"
    ]);
    expect(input[0]).toBe(mage);
  });
});

describe("buildEntries", () => {
  test("joins each player with their record and spec names", () => {
    expect(entries.map((entry) => entry.roleName)).toEqual(["Tank", "Ranged"]);
    expect(entries[0]?.member).toBeUndefined();
    expect(entries[1]).toMatchObject({
      member,
      specName: "Fire",
      secondName: ""
    });
  });
});

describe("matchesSearch and visibleEntries", () => {
  test("searches names, class, spec and role", () => {
    const [first] = entries;

    expect(first && matchesSearch(first, "prot")).toBe(true);
    expect(first && matchesSearch(first, "mage")).toBe(false);
  });

  test("applies the standing filter, then the search", () => {
    const ids = (query: string, filter: "all" | "Core"): string[] =>
      visibleEntries(entries, query, filter).map(
        (entry) => entry.player.characterId
      );

    expect(ids("", "all")).toEqual(["t", "m"]);
    expect(ids("", "Core")).toEqual(["m"]);
    expect(ids("  TANK ", "all")).toEqual(["t"]);
    expect(ids("tank", "Core")).toEqual([]);
  });
});

describe("matchesFilter", () => {
  test("needs a record for a standing", () => {
    const [first] = entries;

    expect(first && matchesFilter(first, "all")).toBe(true);
    expect(first && matchesFilter(first, "New")).toBe(false);
  });
});

describe("filterLabel", () => {
  test("words all and standings", () => {
    expect(filterLabel("all")).toBe(COPY.all);
    expect(filterLabel("New")).toBe("New");
  });
});

describe("gearTextOf", () => {
  test("prefers gear, then score, then a dash", () => {
    expect(gearTextOf(1234, 9)).toBe("1,234");
    expect(gearTextOf(0, 2000)).toBe("2,000");
    expect(gearTextOf(undefined, null)).toBe(COPY.none);
    expect(gearTextOf(0, 0)).toBe(COPY.none);
  });
});

describe("roleLineOf and playsTextOf", () => {
  test("join the parts that exist", () => {
    expect(roleLineOf("Tank", "Arms")).toBe(`Tank${COPY.offSpec}Arms`);
    expect(roleLineOf("Tank", "")).toBe("Tank");
    expect(playsTextOf("Fire", "Mage")).toBe("Fire Mage");
    expect(playsTextOf("", "Mage")).toBe("Mage");
  });
});

describe("toneOf and pinTextOf", () => {
  test("mark standing and pins", () => {
    expect(toneOf(member)).toBe("g");
    expect(toneOf({ ...member, standing: "New" })).toBe("n");
    expect(toneOf({ ...member, standing: "Regular" })).toBe("");
    expect(pinTextOf("in")).toBe(COPY.pinnedIn);
    expect(pinTextOf("out")).toBe(COPY.pinnedOut);
    expect(pinTextOf(null)).toBeNull();
  });
});

describe("recordOf", () => {
  test("has no attendance before any raid", () => {
    expect(recordOf(member)).toMatchObject({
      attendance: { attended: 3, of: 4 },
      noShows: 1,
      benched: 2,
      tone: "g"
    });
    expect(recordOf({ ...member, of: 0 }).attendance).toBeNull();
  });
});

describe("avatarUrlOf and realNameOf", () => {
  test("treat empty as none", () => {
    expect(avatarUrlOf("a.png")).toBe("a.png");
    expect(avatarUrlOf("")).toBeNull();
    expect(avatarUrlOf(undefined)).toBeNull();
    expect(realNameOf("Sam")).toBe("Sam");
    expect(realNameOf("")).toBeNull();
    expect(realNameOf(null)).toBeNull();
  });
});

describe("toRowView", () => {
  test("builds a row with and without a record", () => {
    const [bare, recorded] = entries.map((entry) => toRowView(entry, onOpen));

    expect(bare?.record).toBeNull();
    expect(bare?.gearText).toBe(COPY.none);
    expect(recorded).toMatchObject({
      key: "m",
      playsText: "Fire Mage",
      roleLine: "Ranged",
      gearText: "1,234",
      verified: false,
      avatarUrl: null
    });
    expect(recorded?.onOpen).toBe(onOpen);
  });
});
