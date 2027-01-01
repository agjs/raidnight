import { COPY } from "@/features/raid/components/LootUpgrade/LootUpgrade.constants";
import type { ILootUpgradeProps } from "@/features/raid/components/LootUpgrade/LootUpgrade.types";

/** What the player would take off for this item. Nothing when there is no worn piece to compare with. */
export function useLootUpgrade({ upgrade }: ILootUpgradeProps) {
  return upgrade === undefined ? null : `${COPY.replaces}${upgrade.over}`;
}
