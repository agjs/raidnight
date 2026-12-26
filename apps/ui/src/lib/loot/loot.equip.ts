import type { ICharacter } from "@/lib/character/Character.types";
import { isListed } from "@/lib/loot/loot.text";
import type { IItem } from "@/lib/loot/loot.types";

/**
 * A character can equip an item when its class is on the item and the item is not limited to
 * other classes.
 */
export function canEquip(item: IItem, cls: ICharacter["cls"]): boolean {
  if (!item.classes.includes(cls.toLowerCase())) {
    return false;
  }

  if (!isListed(item.only)) {
    return true;
  }

  return item.only.includes(cls);
}
