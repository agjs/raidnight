/**
 * A box that opens over the page beside the element it is rendered in (its anchor). It always stays inside the
 * window: it opens on the other side, shifts, or scrolls inside itself when there is no room. What it holds
 * (a `Menu floating`, a list) brings its own look.
 */
import { cn } from "@/lib/classnames/cn";

import { POPOVER_CLASS, WIDTH } from "./Popover.constants";
import { usePopover } from "./Popover.hooks";
import type { IPopoverProps } from "./Popover.types";

export function Popover({
  placement = "bottom-start",
  width = WIDTH,
  as: Tag = "div",
  sheet = false,
  ...rest
}: IPopoverProps) {
  const view = usePopover(placement, width);

  return (
    <Tag
      ref={view.boxRef}
      style={view.style}
      className={cn(POPOVER_CLASS.box, sheet && POPOVER_CLASS.sheet)}
      {...rest}
    />
  );
}

export default Popover;
