import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";
import { forgetShared } from "@/lib/session/Session.record";

import {
  toLineUpSettingsBody,
  toSettingsBody
} from "@/features/lead/Lead.settings.utils";
import type { ILeaderSettings } from "@/features/lead/Lead.types";

export function useSaveRulesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([rules]: [rules: IRichTextDoc]) => {
      await apiClient.PUT("/api/admin/community/rules", { body: { rules } });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSaveSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([settings]: [settings: ILeaderSettings]) => {
      await apiClient.PUT("/api/lead/settings", {
        body: toSettingsBody(settings)
      });
      await apiClient.PUT("/api/lead/line-up-settings", {
        body: toLineUpSettingsBody(settings)
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
