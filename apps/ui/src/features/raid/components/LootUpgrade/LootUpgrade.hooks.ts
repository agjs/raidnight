import type { ILootUpgradeProps } from "@/features/raid/components/LootUpgrade/LootUpgrade.types";

/** A small positive gain should never round down to a claim of zero. */
export function useLootUpgrade({ upgrade }: ILootUpgradeProps) {
  if (upgrade === undefined) {
    return null;
  }

  const gain = upgrade.percent < 1 ? "<1%" : `+${upgrade.percent.toFixed(0)}%`;

  return `Est. ${gain} slot value vs ${upgrade.over}`;
}
