import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useRestoreMemberMutation } from "@/features/lead/Lead.roster.mutations";
import { useRemovedMembers } from "@/features/lead/Lead.roster.queries";
import { COPY } from "@/features/lead/components/RemovedMembers/RemovedMembers.constants";
import type { IRemovedMembersView } from "@/features/lead/components/RemovedMembers/RemovedMembers.types";
import {
  removedOnLabel,
  restoredMessage
} from "@/features/lead/components/RemovedMembers/RemovedMembers.utils";

export function useRemovedMembersView(): IRemovedMembersView | null {
  const { data: session } = useSession();
  const admin = session?.role === "admin";
  const { data: removed } = useRemovedMembers(admin);
  const restore = useRestoreMemberMutation();
  const toast = useToast();

  if (!admin || !removed || removed.length === 0) {
    return null;
  }

  const rows = removed.map((member) => ({
    userId: member.userId,
    name: member.name,
    removedLine: removedOnLabel(member.removedAt),
    onRestore: () => {
      restore.mutate([member.userId], {
        onSuccess: () => {
          toast(restoredMessage(member.name));
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    }
  }));

  return {
    heading: COPY.heading,
    isPending: restore.isPending,
    rows
  };
}
