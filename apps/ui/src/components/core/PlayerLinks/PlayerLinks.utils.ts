import type { IPlayerLinkPart } from "@/components/core/PlayerLinks/PlayerLinks.types";

/** The words before a name: nothing before the first, "and" before the last, a comma otherwise. */
export function nameSeparator(index: number, count: number): string {
  if (index === 0) {
    return "";
  }

  if (index === count - 1) {
    return " and ";
  }

  return ", ";
}

export function playerLinkParts(names: string[]): IPlayerLinkPart[] {
  return names.map((name, index) => ({
    name,
    separator: nameSeparator(index, names.length)
  }));
}
