import { useCommunitySettings } from "@/features/lead/Lead.settings.queries";
import type { ICommunitySettings } from "@/features/lead/Lead.types";

/** The community page once it has loaded; undefined until then. */
export function useLoadedCommunity(): ICommunitySettings | undefined {
  const { data } = useCommunitySettings(true);

  return data;
}
