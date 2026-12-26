import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

/** What the first-time flow starts from, once the account data is in. */
export interface ISetupData {
  initial: ICharacter;
  specs: ISpec[];
  usual: IUsualSlot[];
  adding: boolean;
}
