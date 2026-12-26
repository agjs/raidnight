import type { RaidRole } from "@/lib/game/Game.types";

import { ICON_PATHS } from "@/components/ui/Icon/Icon.constants";
import type { IconName } from "@/components/ui/Icon/Icon.types";
import { roleIconName } from "@/components/ui/Icon/Icon.utils";

/** The inner markup of an icon, as the page has always inserted it. */
export function useIconMarkup(name: IconName): { __html: string } {
  return { __html: ICON_PATHS[name] };
}

export function useRoleIconName(role: RaidRole): IconName {
  return roleIconName(role);
}
