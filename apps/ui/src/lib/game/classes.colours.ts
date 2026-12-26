import type { ClassName } from "@/lib/game/Game.types";

/**
 * [background, text] for a class, as in game. Text is white unless a class needs dark text.
 */
export const CLASS_COLOURS: Record<ClassName, readonly [string, string?]> = {
  Warrior: ["#C69B6D"],
  Druid: ["#FF7C0A"],
  Priest: ["#e8e8e8", "#111"],
  Shaman: ["#2f86e6"],
  Paladin: ["#F48CBA", "#111"],
  Mage: ["#3FC7EB", "#06222b"],
  Rogue: ["#FFF468", "#221f00"],
  Hunter: ["#AAD372", "#16240a"],
  Warlock: ["#8788EE"]
};
