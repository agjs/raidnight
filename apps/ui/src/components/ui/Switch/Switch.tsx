/**
 * An on/off switch with its knob (the `i` inside it). Brass when on.
 * Its look is closed: no `className`, no `style`; the parent places it. While its change is being saved its knob fades in and
 * out and it takes no second press (see `usePress`).
 */
import { cn } from "@/lib/classnames/cn";
import { usePress } from "@/lib/press/Press.hooks";

import { SWITCH_BUSY, switchVariants } from "./Switch.constants";
import type { ISwitchProps } from "./Switch.types";

export function Switch({
  on,
  disabled = false,
  type = "button",
  onClick,
  ...rest
}: ISwitchProps) {
  const { spinning, onPress } = usePress(onClick);

  return (
    <button
      type={type}
      className={cn(switchVariants({ on }), spinning && SWITCH_BUSY)}
      aria-busy={spinning ? true : undefined}
      disabled={spinning || disabled}
      onClick={onPress}
      {...rest}
    />
  );
}

export default Switch;
