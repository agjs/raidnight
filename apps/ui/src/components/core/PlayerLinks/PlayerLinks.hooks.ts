import type { IPlayerLinkPart } from "@/components/core/PlayerLinks/PlayerLinks.types";
import { playerLinkParts } from "@/components/core/PlayerLinks/PlayerLinks.utils";

export function usePlayerLinkParts(names: string[]): IPlayerLinkPart[] {
  return playerLinkParts(names);
}
