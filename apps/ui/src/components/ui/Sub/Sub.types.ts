import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { subVariants } from "./Sub.constants";

export type SubTag = "p" | "div" | "span";

export type ISubProps = Omit<
  ComponentPropsWithoutRef<"p">,
  "className" | "style"
> &
  VariantProps<typeof subVariants> & {
    as?: SubTag;
  };
