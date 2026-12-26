import { type Role } from "../roles/roles.types";

export const SIZE = 5;

export const ORDER: Record<Role, number> = {
  tank: 0,
  melee: 1,
  ranged: 2,
  healer: 3,
};

/*
 * What a class brings to its own party of five, by the role it plays. Classic rules: it is an assumption that
 * Forever kept them. A player whose class is not known brings nothing and is placed by role alone.
 */
export const BRINGS: Record<string, Partial<Record<Role, string>>> = {
  Shaman: {
    melee: "Windfury Totem",
    ranged: "caster totems",
    healer: "Mana Tide Totem",
  },
  Warrior: { tank: "Battle Shout", melee: "Battle Shout" },
  Druid: {
    tank: "Leader of the Pack",
    melee: "Leader of the Pack",
    ranged: "Moonkin Aura",
  },
  Hunter: { ranged: "Trueshot Aura" },
};
