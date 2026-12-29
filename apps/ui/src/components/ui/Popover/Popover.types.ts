import type { ComponentPropsWithoutRef } from "react";

import type { Placement } from "@floating-ui/react-dom";

export type IPopoverProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> & {
  /** Where the box opens beside its anchor when there is room. It flips and shifts when there is not. */
  placement?: Placement;
  /** Pixels wide; a menu's width without it. The window's width still caps it. */
  width?: number;
  /** A `span` where the box sits inside a line of text or another span. */
  as?: "div" | "span";
  /** On a phone, open as a sheet at the bottom of the screen instead. */
  sheet?: boolean;
};
