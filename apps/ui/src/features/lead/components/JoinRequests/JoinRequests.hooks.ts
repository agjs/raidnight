import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useAnswerJoinRequestMutation } from "@/features/lead/Lead.roster.mutations";
import { useJoinRequests } from "@/features/lead/Lead.roster.queries";
import type { IJoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests.types";
import {
  acceptedMessage,
  charactersLineOf,
  declinedMessage,
  headlineOf,
  nameLineOf,
  offerLineOf
} from "@/features/lead/components/JoinRequests/JoinRequests.utils";

export function useJoinRequestsView(): IJoinRequestsView | null {
  const { data: session } = useSession();
  const admin = session?.role === "admin";
  const { data: requests } = useJoinRequests(admin);
  const answer = useAnswerJoinRequestMutation();
  const toast = useToast();

  if (!admin || !requests || requests.length === 0) {
    return null;
  }

  const rows = requests.map((request) => ({
    id: request.id,
    nameLine: nameLineOf(request.name, request.realName),
    charactersLine: charactersLineOf(request.characters),
    offerLine: offerLineOf(request),
    message: request.messageDoc,
    onDecline: () => {
      answer.mutate([request.id, false], {
        onSuccess: () => {
          toast(declinedMessage(request.name));
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    },
    onAccept: () => {
      answer.mutate([request.id, true], {
        onSuccess: () => {
          toast(acceptedMessage(request.name));
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    }
  }));

  return {
    headline: headlineOf(requests.length),
    isPending: answer.isPending,
    rows
  };
}
