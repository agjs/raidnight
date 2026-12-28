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
  /** The raid is over: its page is a record, with nothing left to ask for or decide. */
  ended: boolean;
  /** The loot tab opens on everyone's reserves whatever the lock. */
  opensOnReserves: boolean;
  /** How often the reader asked to pick: after one, the loot tab shows the loot to pick from. */
  pickRequests: number;
  editRole: "leader" | "helper" | null;
  requests: IBossRequest[];
  isLeader: boolean;
  onPickFromLoot: () => void;
}
