import type { IPlayerProfile } from "@/lib/character/Character.types";

export interface IProfileGearProps {
  gear: NonNullable<IPlayerProfile["game"]>["gear"];
  /** When the gear was read from the game, as an ISO date; null when it never was. */
  readAt: string | null;
}
