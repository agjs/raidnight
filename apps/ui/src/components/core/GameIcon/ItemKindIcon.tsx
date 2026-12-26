/*
 * The app's own picture for an item the game's host does not have: a plain line drawing by kind, in the
 * current text colour (ivory or brass on charcoal). Drawn inline, so it needs no network request.
 */
import { useKindPaths } from "@/components/core/GameIcon/ItemKindIcon.hooks";
import type { IItemKindIconProps } from "@/components/core/GameIcon/ItemKindIcon.types";

export function ItemKindIcon({ kind, size, className }: IItemKindIconProps) {
  const paths = useKindPaths(kind);
  const shapes = paths.map((d) => <path key={d} d={d} />);

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.6}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      focusable='false'
    >
      {shapes}
    </svg>
  );
}
