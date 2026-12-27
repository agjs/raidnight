import { DRUID_EFFECTS } from "./groups.effects.druid";
import {
  HUNTER_EFFECTS,
  MAGE_EFFECTS,
  WARLOCK_EFFECTS,
  WARRIOR_EFFECTS,
} from "./groups.effects.others";
import { PALADIN_EFFECTS } from "./groups.effects.paladin";
import { PRIEST_EFFECTS } from "./groups.effects.priest";
import { SHAMAN_EFFECTS } from "./groups.effects.shaman";
import { type IEffect } from "./groups.types";

/*
 * Every effect a class brings to a party or a raid in World of Warcraft: Forever, level 60. Kept by hand, from the
 * game client's spell data, build 1.60.1: each entry gives its spell id, so anyone can check it. Effects of older
 * versions that Forever does not have are listed in docs/product/party-effects.md, not here. To change an entry
 * when the game changes, see that document.
 */
export const EFFECTS: readonly IEffect[] = [
  ...SHAMAN_EFFECTS,
  ...PALADIN_EFFECTS,
  ...PRIEST_EFFECTS,
  ...DRUID_EFFECTS,
  ...HUNTER_EFFECTS,
  ...WARRIOR_EFFECTS,
  ...WARLOCK_EFFECTS,
  ...MAGE_EFFECTS,
];
