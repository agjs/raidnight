import { useMutation, useQueryClient } from "@tanstack/react-query";

import { forgetShared } from "@/lib/session/Session.record";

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
