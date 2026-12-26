import { describe, expect, test } from "bun:test";
import {
  holds,
  readAccount,
  readCharacters,
} from "../../../src/lib/battlenet/battlenet";

const answer = (chars: unknown[]) => ({
  id: 4242,
  wow_accounts: [{ id: 1, characters: chars }],
  collections: { href: "x" },
});

describe("Battle.net account answer", () => {
  test("reads the account id and each character's slug from its profile link", () => {
    const a = readAccount(
      answer([
        {
          name: "Primal",
          level: 60,
          character: {
            href: "https://eu.api.blizzard.com/profile/wow/character/primal-fury?namespace=profile-forever-eu",
          },
        },
        {
          name: "Moo",
          level: 1,
          protected_character: {
            href: "https://eu.api.blizzard.com/profile/user/wow/protected-character/moo-cow?namespace=profile-forever-eu",
          },
          character: {
            href: "https://eu.api.blizzard.com/profile/wow/character/moo-cow",
          },
        },
      ])
    );

    expect(a.accountId).toBe("4242");
    expect(a.slugs.sort()).toEqual(["moo-cow", "primal-fury"]);
    expect(holds(a, "Primal", "Fury")).toBe(true);
    expect(holds(a, "primal", "FURY")).toBe(true);
    // same first name, another surname: someone else's character
    expect(holds(a, "Primal", "Stone")).toBe(false);
  });
  test("a link with a realm in it is not a Forever slug; first names are the fallback", () => {
    const a = readAccount(
      answer([
        {
          name: "Primal",
          character: {
            href: "https://eu.api.blizzard.com/profile/wow/character/silvermoon/primal?namespace=profile-eu",
          },
        },
      ])
    );

    expect(a.slugs).toEqual([]);
    expect(holds(a, "Primal", "Fury")).toBe(true);
    expect(holds(a, "Other", "Fury")).toBe(false);
  });
  test("an answer with no characters holds nothing", () => {
    const a = readAccount({ id: 1 });

    expect(a.slugs).toEqual([]);
    expect(holds(a, "Primal", "Fury")).toBe(false);
  });
});

describe("characters to pick from", () => {
  test("highest level first, with surname from the link, class and faction by name", () => {
    const list = readCharacters({
      id: 1,
      wow_accounts: [
        {
          characters: [
            {
              name: "Moo",
              level: 1,
              playable_class: { name: "Shaman" },
              faction: { type: "HORDE", name: "Horde" },
              character: {
                href: "https://eu.api.blizzard.com/profile/wow/character/moo-cow?namespace=profile-forever-eu",
              },
            },
            {
              name: "Primal",
              level: 60,
              playable_class: { name: "Druid" },
              faction: { type: "HORDE", name: "Horde" },
              character: {
                href: "https://eu.api.blizzard.com/profile/wow/character/primal-fury?namespace=profile-forever-eu",
              },
            },
          ],
        },
      ],
    });

    expect(list.map((c) => c.firstName)).toEqual(["Primal", "Moo"]);
    expect(list[0]).toEqual({
      firstName: "Primal",
      surname: "Fury",
      cls: "Druid",
      faction: "Horde",
      level: 60,
    });
  });
  test("what Blizzard does not say is null, for the player to fill in", () => {
    const [c] = readCharacters({
      wow_accounts: [{ characters: [{ name: "Skull" }] }],
    });

    expect(c).toEqual({
      firstName: "Skull",
      surname: null,
      cls: null,
      faction: null,
      level: null,
    });
  });
});
