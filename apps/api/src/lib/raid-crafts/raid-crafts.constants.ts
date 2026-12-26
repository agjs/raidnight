import { type SupplyKey } from "./raid-crafts.types";

/*
 * What of a character's recipes matters to a raid. A leatherworker knows a hundred recipes; a raid cares that she
 * makes armour kits and drums. Each recipe is sorted into one kind of raid supply by its profession and its name,
 * or into none. Pure: names in, kinds out.
 *
 * The rules are by name because that is what Blizzard gives for a known recipe. ASSUMPTION: Forever names its
 * consumables the way Classic does ("Flask of …", "Enchant Chest - …", "Dense Sharpening Stone").
 */
export const SUPPLIES = [
  {
    key: "flasks",
    profession: "Alchemy",
    label: "Flasks",
    hint: "Raid-long buffs",
  },
  {
    key: "elixirs",
    profession: "Alchemy",
    label: "Elixirs",
    hint: "Battle and guardian elixirs",
  },
  {
    key: "potions",
    profession: "Alchemy",
    label: "Potions",
    hint: "Healing, mana and protection",
  },
  {
    key: "enchants",
    profession: "Enchanting",
    label: "Enchants",
    hint: "For weapons and armor",
  },
  {
    key: "oils",
    profession: "Enchanting",
    label: "Weapon oils",
    hint: "Wizard and mana oils",
  },
  {
    key: "stones",
    profession: "Blacksmithing",
    label: "Sharpening stones",
    hint: "And weightstones",
  },
  {
    key: "kits",
    profession: "Leatherworking",
    label: "Armor kits",
    hint: "Extra armor or stamina",
  },
  {
    key: "drums",
    profession: "Leatherworking",
    label: "Drums",
    hint: "Party buffs",
  },
  { key: "food", profession: "Cooking", label: "Raid food", hint: "Stat food" },
  {
    key: "bandages",
    profession: "First Aid",
    label: "Bandages",
    hint: "Healing out of combat",
  },
  {
    key: "gadgets",
    profession: "Engineering",
    label: "Engineering",
    hint: "Bombs, repair bots, cables",
  },
  { key: "bags", profession: "Tailoring", label: "Bags", hint: "More room" },
] as const;

export const RULES: {
  key: SupplyKey;
  profession: string | null;
  name: RegExp;
}[] = [
  { key: "flasks", profession: "Alchemy", name: /^flask\b/i },
  { key: "elixirs", profession: "Alchemy", name: /\belixir\b/i },
  { key: "potions", profession: "Alchemy", name: /\bpotion\b/i },
  { key: "oils", profession: "Enchanting", name: /\boil$/i },
  { key: "enchants", profession: "Enchanting", name: /^enchant\b/i },
  {
    key: "stones",
    profession: "Blacksmithing",
    name: /sharpening stone|weightstone|grinding stone/i,
  },
  { key: "kits", profession: "Leatherworking", name: /armor kit/i },
  { key: "drums", profession: "Leatherworking", name: /^drums\b/i },
  { key: "bandages", profession: "First Aid", name: /bandage/i },
  {
    key: "gadgets",
    profession: "Engineering",
    name: /repair bot|bomb|sapper|jumper cables|dynamite|grenade|reflector/i,
  },
  { key: "bags", profession: "Tailoring", name: /\bbag$/i },
  // every cooked dish is food; the two things Cooking also lists that are not are left out by name
  {
    key: "food",
    profession: "Cooking",
    name: /^(?!.*(?:cooking fire|camp ?fire)).+$/i,
  },
];
