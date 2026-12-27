/**
 * A choice between a few short options. `Seg` is the frame of a switch and `SegButton` one option of it;
 * `Chip` is an option that stands on its own, as a pill. Their look is closed: no `className`, no `style`.
 */
import { cn } from "@/lib/classnames/cn";
import { usePress } from "@/lib/press/Press.hooks";

import { Spinner } from "@/components/ui/Spinner/index";

import {
  SEG_BUTTON_BUSY,
  chipVariants,
  segButtonVariants,
  segVariants
} from "./Seg.constants";
import type { IChipProps, ISegButtonProps, ISegProps } from "./Seg.types";

export function Seg({ role = "group", ...rest }: ISegProps) {
  return <div role={role} className={segVariants()} {...rest} />;
}

export function SegButton({
  on,
  size,
  disabled = false,
  type = "button",
  onClick,
  children,
  ...rest
}: ISegButtonProps) {
  const { spinning, onPress } = usePress(onClick);

  return (
    <button
      type={type}
      className={cn(
        segButtonVariants({ on, size }),
        spinning && SEG_BUTTON_BUSY
      )}
      aria-busy={spinning ? true : undefined}
      disabled={spinning || disabled}
      onClick={onPress}
      {...rest}
    >
      {spinning ? <Spinner /> : null}
      {children}
    </button>
  );
}

export function Chip({ on, type = "button", ...rest }: IChipProps) {
  return <button type={type} className={chipVariants({ on })} {...rest} />;
}

export default Seg;
