import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { rememberTimesLater } from "@/lib/session/Session.memory";
import { fetchMyRecord, forgetShared } from "@/lib/session/Session.record";

export function useFinishSetupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    // No server call: the setup counts as done once the character exists, and that was saved on the way.
    mutationFn: () => Promise.resolve(),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/**
 * "Set them later" on the times step: the player's own choice, kept on this device, so the site stops asking.
 * No server call: the times stay unset, and the player sets them on their own page when they are ready.
 */
export function useTimesLaterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const me = await unwrap(fetchMyRecord());

      rememberTimesLater(me.user.id);
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
