import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

import { LEAD_KEYS } from "@/features/lead/Lead.constants";
import { toLeaderSettings } from "@/features/lead/Lead.settings.utils";
import type {
  ICommunitySettings,
  ICraftGuide,
  ILeaderSettings
} from "@/features/lead/Lead.types";

export const useSettings = () =>
  useQuery({
    queryKey: LEAD_KEYS.settings(),
    queryFn: async (): Promise<ILeaderSettings> => {
      const [settings, lineUps] = await Promise.all([
        unwrap(apiClient.GET("/api/lead/settings")),
        unwrap(apiClient.GET("/api/lead/line-up-settings"))
      ]);

      return toLeaderSettings(settings, lineUps);
    }
  });

/** Admin: the community's own page. Only fetched when `enabled`. */
export const useCraftGuide = (spec: string | null) =>
  useQuery({
    queryKey: LEAD_KEYS.craftGuide(spec),
    queryFn: (): Promise<ICraftGuide> =>
      unwrap(
        apiClient.GET("/api/crafting/guide", {
          params: { query: { spec: spec ?? undefined } }
        })
      ),
    placeholderData: (prev) => prev
  });

export const useRules = () =>
  useQuery({
    queryKey: LEAD_KEYS.rules(),
    queryFn: (): Promise<{
      rules: IRichTextDoc | null;
      updatedAt: string | null;
    }> => unwrap(apiClient.GET("/api/community/rules"))
  });

export const useCommunitySettings = (enabled: boolean) =>
  useQuery({
    queryKey: LEAD_KEYS.communitySettings(),
    queryFn: (): Promise<ICommunitySettings> =>
      unwrap(apiClient.GET("/api/admin/community")),
    enabled
  });
