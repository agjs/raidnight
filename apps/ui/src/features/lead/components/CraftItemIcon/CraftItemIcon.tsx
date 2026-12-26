// An item's picture from the game, or the profession's icon when the game has none.
import { cn } from "@/lib/classnames/cn";

import { GameIcon } from "@/components/core/GameIcon/index";
import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";

import { ITEM_ICON_CLASS } from "@/features/lead/components/CraftItemIcon/CraftItemIcon.constants";
import { useCraftItemIcon } from "@/features/lead/components/CraftItemIcon/CraftItemIcon.hooks";
import type {
  ICraftItemIconProps,
  ICraftItemIconViewProps
} from "@/features/lead/components/CraftItemIcon/CraftItemIcon.types";

export function CraftItemIconView({ view }: ICraftItemIconViewProps) {
  const fallback =
    view.fallbackName !== null ? (
      <ProfessionIcon name={view.fallbackName} size={view.size} />
    ) : (
      <span
        className={cn(ITEM_ICON_CLASS, "inline-block")}
        style={view.emptyStyle}
      />
    );

  return (
    <GameIcon
      icon={view.icon}
      size={view.size}
      className={ITEM_ICON_CLASS}
      fallback={fallback}
    />
  );
}

export function CraftItemIcon(props: ICraftItemIconProps) {
  const view = useCraftItemIcon(props);

  return <CraftItemIconView view={view} />;
}

export default CraftItemIcon;
