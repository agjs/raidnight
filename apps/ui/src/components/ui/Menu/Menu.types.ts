import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { menuVariants } from "./Menu.constants";

export type MenuTag = "div" | "nav";

export type IMenuProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> &
  VariantProps<typeof menuVariants> & {
    as?: MenuTag;
  };
