import type { RaidRole } from "@/lib/game/Game.types";

/** The raid role of each spec, keyed "class/spec". One entry per spec in data/seed/stat-weights.json. */
const ROLE_BY_SPEC: Record<string, RaidRole> = {
  "warrior/arms": "melee",
  "warrior/fury": "melee",
  "warrior/protection": "tank",
  "paladin/holy": "healer",
  "paladin/protection": "tank",
  "paladin/retribution": "melee",
  "hunter/beast_mastery": "ranged",
  "hunter/marksmanship": "ranged",
  "hunter/survival": "ranged",
  "rogue/assassination": "melee",
  "rogue/combat": "melee",
  "rogue/subtlety": "melee",
  "priest/discipline": "healer",
  "priest/holy": "healer",
  "priest/shadow": "ranged",
  "shaman/elemental": "ranged",
  "shaman/enhancement": "melee",
  "shaman/restoration": "healer",
  "mage/arcane": "ranged",
  "mage/fire": "ranged",
  "mage/frost": "ranged",
  "warlock/affliction": "ranged",
  "warlock/demonology": "ranged",
  "warlock/destruction": "ranged",
  "druid/balance": "ranged",
  "druid/bear": "tank",
  "druid/feral": "melee",
  "druid/restoration": "healer"
};

export function roleOfSpec(specId: string): RaidRole {
  const role: RaidRole | undefined = ROLE_BY_SPEC[specId];

  if (role === undefined) {
    throw new Error(`No raid role for spec ${specId}`);
  }

  return role;
}
