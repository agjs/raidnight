import { useLootUpgrade } from "@/features/raid/components/LootUpgrade/LootUpgrade.hooks";
import type { ILootUpgradeProps } from "@/features/raid/components/LootUpgrade/LootUpgrade.types";

export function LootUpgrade(props: ILootUpgradeProps) {
  const text = useLootUpgrade(props);

  return text === null ? null : (
    <small className='block text-[13px] leading-[1.4] font-semibold text-ok'>
      {text}
    </small>
  );
}

export default LootUpgrade;
