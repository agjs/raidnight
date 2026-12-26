import { capitalise, oneOf } from "@/lib/format/Text.utils";
import { CLASS_NAMES, FACTIONS, REGIONS } from "@/lib/game/Game.constants";
import type { ClassName, Faction, Region } from "@/lib/game/Game.types";

export function classOf(serverClass: string): ClassName {
  return oneOf(CLASS_NAMES, capitalise(serverClass), "class");
}

/** The web's spec id, "warrior/fury", from the server's class and spec. */
export function specIdOf(cls: string, spec: string): string {
  return `${cls.toLowerCase()}/${spec}`;
}

export const regionOf = (value: string): Region =>
  oneOf(REGIONS, value, "region");

export const factionOf = (value: string): Faction =>
  oneOf(FACTIONS, value, "faction");
