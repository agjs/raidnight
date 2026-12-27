/** Sample words for the stories: the raids, people and items of the sample community. Shown only in Storybook. */
export const SAMPLE_COMMUNITY = "The Late Shift";

export const SAMPLE_RAIDS = [
  { name: "Onyxia's Lair", when: "Wed 30 Dec, 20:00", signed: 18, size: 20 },
  { name: "The Barrow Deeps", when: "Thu 31 Dec, 20:30", signed: 9, size: 10 },
  { name: "Hyjal Summit", when: "Sun 3 Jan, 19:30", signed: 22, size: 25 }
] as const;

export const SAMPLE_PLAYERS = [
  { name: "Brakk", cls: "Warrior", spec: "Protection", role: "tank" },
  { name: "Mendra", cls: "Priest", spec: "Holy", role: "healer" },
  { name: "Vexa", cls: "Rogue", spec: "Combat", role: "melee" },
  { name: "Lumen", cls: "Mage", spec: "Frost", role: "ranged" },
  { name: "Thistle", cls: "Druid", spec: "Restoration", role: "healer" },
  { name: "Korrin", cls: "Hunter", spec: "Marksmanship", role: "ranged" }
] as const;

export const SAMPLE_ITEMS = [
  { name: "Shard of the Scale", slot: "Trinket", colour: "#a335ee" },
  { name: "Ancient Cornerstone Grimoire", slot: "Off hand", colour: "#a335ee" },
  { name: "Black Lotus", slot: "Reagent", colour: "#1eff00" }
] as const;
