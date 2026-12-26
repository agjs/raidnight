import type { ItemKind } from "@/components/core/GameIcon/GameIcon.utils.types";
import { KIND_PATHS } from "@/components/core/GameIcon/ItemKindIcon.constants";

/** The lines that draw an item kind; each one is a path in the picture. */
export function useKindPaths(kind: ItemKind): readonly string[] {
  return KIND_PATHS[kind];
}
