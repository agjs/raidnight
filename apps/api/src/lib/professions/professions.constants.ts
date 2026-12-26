import { type IProfession } from "./professions.types";

export const PROFESSIONS: IProfession[] = [
  { name: "Alchemy", kind: "crafting", makes: "Flasks, elixirs and potions" },
  { name: "Blacksmithing", kind: "crafting", makes: "Plate, mail and weapons" },
  { name: "Enchanting", kind: "crafting", makes: "Weapon and armour enchants" },
  {
    name: "Engineering",
    kind: "crafting",
    makes: "Bombs, repair bots and gadgets",
  },
  {
    name: "Jewelcrafting",
    kind: "crafting",
    makes: "Gems, rings and necklaces",
  },
  {
    name: "Leatherworking",
    kind: "crafting",
    makes: "Leather, mail and drums",
  },
  { name: "Tailoring", kind: "crafting", makes: "Cloth armour and bags" },
  {
    name: "Herbalism",
    kind: "gathering",
    makes: "Herbs for flasks and potions",
  },
  { name: "Mining", kind: "gathering", makes: "Ore and stone" },
  { name: "Skinning", kind: "gathering", makes: "Leather and hides" },
  { name: "Cooking", kind: "secondary", makes: "Raid food" },
  { name: "First Aid", kind: "secondary", makes: "Bandages" },
  { name: "Fishing", kind: "secondary", makes: "Fish for raid food" },
];

/** The two main professions a player may choose: crafting or gathering, never the secondary ones. */
export const PLAYER_LIMIT = 2;
