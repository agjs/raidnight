import type { IPartyBuffsProps } from "@/features/raid/components/PartyBuffs/PartyBuffs.types";
import { buffViewOf } from "@/features/raid/components/PartyBuffs/PartyBuffs.utils";

export function usePartyBuffs({ effects, members, players }: IPartyBuffsProps) {
  return effects.map((effect) => buffViewOf(effect, members, players));
}
