/** The profession whose painted icon stands for each of the guide's groups. */
export const GROUP_ICON: Record<string, string> = {
  flask: "Alchemy",
  food: "Cooking",
  potion: "Alchemy",
  weapon: "Blacksmithing",
  misc: "Herbalism",
  enchant: "Enchanting"
};

export const GROUP_ICON_FALLBACK = "Alchemy";

export const GROUP_ICON_SIZE = 30;

export const MAIN_ICON_SIZE = 40;

export const ALT_ICON_SIZE = 20;

/** The enchant group: its rows are enchants, which stand for the profession that applies them. */
export const ENCHANT_KEY = "enchant";

export const ENCHANT_STAND = "Enchanting";

export const COPY = {
  standIns: "Stand-ins",
  nobodyHere: "Nobody here yet",
  madeHere: " made here"
} as const;
