/*
 * The game's own picture of an item, from Blizzard's host. When the host does not have it, the app's own
 * drawing for the item's kind is shown. With no usable name at all, `fallback` is shown, or nothing.
 */
import { useGameIcon } from "@/components/core/GameIcon/GameIcon.hooks";
import type { IGameIconProps } from "@/components/core/GameIcon/GameIcon.types";
import { ItemKindIcon } from "@/components/core/GameIcon/ItemKindIcon";

export function GameIcon({
  icon,
  size,
  className,
  fallback = null,
  kind = "unknown"
}: IGameIconProps) {
  const { src, advance, hasName } = useGameIcon(icon);

  if (src === null) {
    return hasName ? (
      <ItemKindIcon kind={kind} size={size} className={className} />
    ) : (
      <>{fallback}</>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt=''
      width={size}
      height={size}
      loading='lazy'
      onError={advance}
    />
  );
}

export default GameIcon;
