/* The words that place an item in a kind: the first kind whose words match wins. */

export const KIND_WORDS = [
  ["recipe", /recipe|pattern|plan|formula|schematic|manual|scroll|book/],
  ["consumable", /consum|potion|flask|food|elixir|drink|bandage|phial/],
  ["trinket", /trinket|ring|neck|cloak|jewel/],
  [
    "weapon",
    /weapon|sword|axe|mace|dagger|staff|bow|gun|wand|polearm|fist|shield|offhand|one.?hand|two.?hand/
  ],
  [
    "armour",
    /armou?r|head|chest|shoulder|legs|feet|hands|wrist|waist|helm|boots|gloves|robe|mail|leather|plate|cloth|belt/
  ]
] as const;
