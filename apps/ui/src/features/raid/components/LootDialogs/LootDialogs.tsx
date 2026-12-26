import { HoldDialog } from "@/features/raid/components/HoldDialog/index";
import { useLootDialogs } from "@/features/raid/components/LootDialogs/LootDialogs.hooks";
import type { ILootDialogsProps } from "@/features/raid/components/LootDialogs/LootDialogs.types";
import { SaleDialog } from "@/features/raid/components/SaleDialog/index";

export function LootDialogs(props: ILootDialogsProps) {
  const { sale, hold } = useLootDialogs(props);

  return (
    <>
      {sale !== null && (
        <SaleDialog
          raidId={props.raidId}
          item={sale.item}
          bossName={sale.bossName}
          reservedCount={sale.reservedCount}
          onClose={props.onCloseSale}
        />
      )}
      {hold !== null && (
        <HoldDialog
          raidId={props.raidId}
          item={hold.item}
          bossName={hold.bossName}
          loot={props.loot}
          confirmed={props.isConfirmed}
          reservedCount={hold.reservedCount}
          onClose={props.onCloseHold}
        />
      )}
    </>
  );
}

export default LootDialogs;
