import { KIND_WORDS } from "@/components/core/GameIcon/GameIcon.utils.constants";
import type { ItemKind } from "@/components/core/GameIcon/GameIcon.utils.types";

/** The game's own picture for an icon name. Nothing else is asked for an item picture. */
const ICON_HOST = (name: string): string =>
  `https://render.worldofwarcraft.com/forever-eu/icons/56/${encodeURIComponent(name)}.jpg`;

/** The picture's name out of a name or a host address. Null when there is no usable name. */
export function iconNameOf(icon: string | null | undefined): string | null {
  const last = (icon ?? "").split("/").pop() ?? "";
  const name = last.replace(/\.(jpg|webp|png)$/i, "").toLowerCase();

  return /^[a-z0-9_]+$/.test(name) ? name : null;
}

/** The address of the picture on the game's host. Null for host 1 and later: there is no second host. */
export function iconSource(name: string, host: number): string | null {
  if (host !== 0) {
    return null;
  }

  return ICON_HOST(name);
}

/** The kind of an item from its category or slot words, for the fallback picture. */
export function itemKindOf(...words: (string | null | undefined)[]): ItemKind {
  const text = words
    .filter((w): w is string => typeof w === "string")
    .join(" ")
    .toLowerCase();
  const found = KIND_WORDS.find(([, re]) => re.test(text));

  return found ? found[0] : "unknown";
}
