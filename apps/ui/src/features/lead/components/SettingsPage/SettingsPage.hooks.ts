import { permissionsOf } from "@/lib/community/permissions";
import { useSession } from "@/lib/session/Session.queries";

import { COPY } from "@/features/lead/components/SettingsPage/SettingsPage.constants";
import type { ISettingsPageView } from "@/features/lead/components/SettingsPage/SettingsPage.types";

export function useSettingsPage(): ISettingsPageView {
  const { data: session } = useSession();

  return {
    isLoaded: session !== undefined,
    canManage: session !== undefined && permissionsOf(session).settings,
    communityName: session?.community?.name ?? COPY.fallbackCommunity
  };
}
