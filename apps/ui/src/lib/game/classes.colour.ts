import type { ClassName } from "@/lib/game/Game.types";
import { CLASS_COLOURS } from "@/lib/game/classes.colours";

export function classColour(cls: ClassName): string {
  return CLASS_COLOURS[cls][0];
}
