import type { ICharacter } from "@/lib/character/Character.types";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBossRequest,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

import type { RaidTab } from "@/features/raid/components/RaidTabs/index";

export interface IRaidColumnsProps {
  tab: RaidTab;
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  character: ICharacter;
  reserves: IReserveState;
  canHold: boolean;
  editRole: "leader" | "helper" | null;
  requests: IBossRequest[];
  isLeader: boolean;
  onPickFromLoot: () => void;
}
