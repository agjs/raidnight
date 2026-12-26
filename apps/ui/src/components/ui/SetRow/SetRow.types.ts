import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { setRowVariants } from "./SetRow.constants";

export type ISetRowProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> &
  VariantProps<typeof setRowVariants>;

export type ISetRowLabelProps = Omit<
  ComponentPropsWithoutRef<"label">,
  "className" | "style"
> &
  VariantProps<typeof setRowVariants>;

export type ISetTextProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "className" | "style"
>;
