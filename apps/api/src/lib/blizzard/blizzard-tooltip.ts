import { fieldAt, listOf, textOf } from "./blizzard-payload";
import { type TipLine } from "./blizzard-map.types";

const plainLine = (value: unknown): TipLine[] => {
  const text = textOf(value);

  return text === null ? [] : [{ kind: "plain", text }];
};

const greenLine = (value: unknown): TipLine[] => {
  const text = textOf(value);

  return text === null ? [] : [{ kind: "green", text }];
};

function bindingLines(raw: unknown): TipLine[] {
  return [
    ...plainLine(fieldAt(raw, "binding", "name")),
    ...plainLine(
      fieldAt(raw, "limit_category") ?? fieldAt(raw, "unique_equipped")
    ),
  ];
}

// The slot and the item type share one line when both are there; a hidden subclass shows the slot alone.
function slotLines(raw: unknown): TipLine[] {
  const slot = textOf(fieldAt(raw, "inventory_type", "name"));
  const type =
    fieldAt(raw, "is_subclass_hidden") === true
      ? null
      : textOf(fieldAt(raw, "item_subclass", "name"));

  if (slot === null) {
    return [];
  }

  return [
    type === null
      ? { kind: "plain", text: slot }
      : { kind: "split", left: slot, right: type },
  ];
}

// Damage and attack speed share one line when both are there.
function damageLines(raw: unknown): TipLine[] {
  const damage = textOf(fieldAt(raw, "weapon", "damage", "display_string"));
  const speed = textOf(
    fieldAt(raw, "weapon", "attack_speed", "display_string")
  );

  if (damage === null) {
    return [];
  }

  return [
    speed === null
      ? { kind: "plain", text: damage }
      : { kind: "split", left: damage, right: speed },
  ];
}

function isEquipBonus(stat: unknown): boolean {
  return fieldAt(stat, "is_equip_bonus") === true;
}

function plainStatLines(stats: unknown[]): TipLine[] {
  return stats
    .filter((stat) => !isEquipBonus(stat))
    .flatMap((stat) => plainLine(fieldAt(stat, "display", "display_string")));
}

function equipBonusLines(stats: unknown[]): TipLine[] {
  return stats.filter(isEquipBonus).flatMap((stat): TipLine[] => {
    const text = textOf(fieldAt(stat, "display", "display_string"));

    return text === null ? [] : [{ kind: "green", text: `Equip: ${text}` }];
  });
}

function enchantLines(raw: unknown): TipLine[] {
  return listOf(fieldAt(raw, "enchantments")).flatMap((enchant) =>
    greenLine(fieldAt(enchant, "display_string"))
  );
}

function requirementLines(raw: unknown): TipLine[] {
  return [
    ...plainLine(fieldAt(raw, "durability", "display_string")),
    ...plainLine(
      fieldAt(raw, "requirements", "playable_classes", "display_string")
    ),
    ...plainLine(fieldAt(raw, "requirements", "level", "display_string")),
  ];
}

function spellLines(raw: unknown): TipLine[] {
  return listOf(fieldAt(raw, "spells")).flatMap((spell) =>
    greenLine(fieldAt(spell, "description"))
  );
}

// A set's name in gold, then each of its bonuses: green when active, dim when not.
function setLines(raw: unknown): TipLine[] {
  const name = textOf(fieldAt(raw, "set", "display_string"));

  if (name === null) {
    return [];
  }

  const bonuses = listOf(fieldAt(raw, "set", "effects")).flatMap(
    (effect): TipLine[] => {
      const text = textOf(fieldAt(effect, "display_string"));

      if (text === null) {
        return [];
      }

      const kind = fieldAt(effect, "is_active") === true ? "green" : "dim";

      return [{ kind, text }];
    }
  );

  return [{ kind: "gold", text: name }, ...bonuses];
}

/*
 * The lines under an item's name, in the game's order: binding, slot and type, damage, armour, stats, enchant,
 * durability, requirements, effects, set. Every line is Blizzard's own words; a missing field gives no line.
 */
export function tooltipOf(raw: unknown): TipLine[] {
  const stats = listOf(fieldAt(raw, "stats"));

  return [
    bindingLines(raw),
    slotLines(raw),
    damageLines(raw),
    plainLine(fieldAt(raw, "weapon", "dps", "display_string")),
    plainLine(fieldAt(raw, "armor", "display", "display_string")),
    plainStatLines(stats),
    enchantLines(raw),
    requirementLines(raw),
    equipBonusLines(stats),
    spellLines(raw),
    setLines(raw),
  ].flat();
}
