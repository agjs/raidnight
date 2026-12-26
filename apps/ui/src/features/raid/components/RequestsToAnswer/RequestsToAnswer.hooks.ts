import type { IBossRequest } from "@/lib/raid/Raid.types";

import { useToast } from "@/components/ui/Toast/index";

import { useDecideBossRequestMutation } from "@/features/raid/Raid.lineup.mutations";
import { COPY } from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer.constants";
import type {
  IRequestsToAnswerProps,
  IRequestsToAnswerView
} from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer.types";

export function useRequestsToAnswer({
  requests,
  plan
}: IRequestsToAnswerProps): IRequestsToAnswerView {
  const decide = useDecideBossRequestMutation();
  const toast = useToast();
  const open = requests.filter((request) => request.status === "open");

  const answer = (
    request: IBossRequest,
    bossName: string,
    approve: boolean
  ) => {
    const verdict = approve ? COPY.approved : COPY.declined;

    decide.mutate([request.id, approve], {
      onSuccess: () => {
        toast(`${verdict}: ${request.fromName} ${COPY.forBoss} ${bossName}.`);
      }
    });
  };

  return {
    label: open.length > 1 ? COPY.manyToAnswer : COPY.oneToAnswer,
    isPending: decide.isPending,
    rows: open.map((request) => {
      const bossName = plan.bosses[request.bossIndex]?.name ?? "";

      return {
        request,
        bossName,
        onApprove: () => {
          answer(request, bossName, true);
        },
        onDecline: () => {
          answer(request, bossName, false);
        }
      };
    })
  };
}
