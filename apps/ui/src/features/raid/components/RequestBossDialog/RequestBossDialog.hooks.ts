import { useToast } from "@/components/ui/Toast/index";

import { useRequestBossMutation } from "@/features/raid/Raid.lineup.mutations";
import { COPY } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.constants";
import type {
  IBossRow,
  IRequestBossDialogProps
} from "@/features/raid/components/RequestBossDialog/RequestBossDialog.types";
import { satOutBosses } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.utils";

export function useRequestBossRows({
  plan,
  onClose
}: IRequestBossDialogProps): IBossRow[] {
  const request = useRequestBossMutation();
  const toast = useToast();

  return satOutBosses(plan).map((boss) => ({
    ...boss,
    handleAsk: () => {
      request.mutate([plan.raid.id, boss.index], {
        onSuccess: () => {
          toast(`${COPY.sentFor} ${boss.name}. ${COPY.decides}`);
          onClose();
        }
      });
    }
  }));
}
