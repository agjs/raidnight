import { describe, expect, test } from "bun:test";

import type { IServerProfile } from "@/lib/community/Community.types";
import { toMembers, toPlayerProfile } from "@/lib/community/Community.utils";

const profile: IServerProfile = {
  characterId: "ch1",
  userId: "u1",
  name: "Quill",
  surname: "Stone",
  cls: "Druid",
  spec: "feral",
  secondSpec: "restoration",
  region: "EU",
  faction: "Horde",
  realName: null,
  about: null,
  cover: "hills",
  armoryUrl: "https://example.test/quill",
  memberSince: "2026-01-05T12:00:00Z",
  attended: { attended: 3, of: 4 },
  professions: [
    {
      name: "Alchemy",
      makes: "Potions",
      skill: 300,
      maxSkill: 375,
      source: "blizzard"
    }
  ]
};

describe("toPlayerProfile", () => {
  test("joins class and spec, and names where a profession came from", () => {
    const player = toPlayerProfile(profile);

    expect(player.spec).toBe("druid/feral");
    expect(player.secondSpec).toBe("druid/restoration");
    expect(player.memberSince).toBe("2026-01-05T12:00:00.000Z");
    expect(player.verified).toBe(false);
    expect(player.game).toBeNull();
    expect(player.professions[0]?.fromGame).toBe(true);
  });

  test("an empty second spec and join date are none", () => {
    const player = toPlayerProfile({
      ...profile,
      secondSpec: "",
      memberSince: null
    });

    expect(player.secondSpec).toBeNull();
    expect(player.memberSince).toBeNull();
  });
});

describe("toMembers", () => {
  test("names the role, and drops an unknown pin and a missing gear score", () => {
    const [member] = toMembers([
      {
        characterId: "ch1",
        userId: "u1",
        name: "Quill",
        surname: "Stone",
        cls: "mage",
        spec: "fire",
        role: "admin",
        standing: "Core",
        pinned: "other",
        you: true,
        owner: false,
        attended: 7,
        of: 8,
        noShows: 1,
        benched: 2,
        lateCancels: 0,
        gear: null
      }
    ]);

    expect(member).toEqual({
      id: "ch1",
      userId: "u1",
      name: "Quill",
      cls: "Mage",
      attended: 7,
      of: 8,
      noShows: 1,
      benched: 2,
      gear: 0,
      standing: "Core",
      role: "Leader",
      pin: null,
      you: true,
      owner: false,
      admin: true
    });
  });
});
