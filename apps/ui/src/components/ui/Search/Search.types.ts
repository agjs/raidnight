import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type { searchVariants } from "./Search.constants";

export type ISearchProps = Omit<
  ComponentProps<"label">,
  "className" | "style"
> &
  VariantProps<typeof searchVariants>;

export type ISearchInputProps = Omit<
  ComponentProps<"input">,
  "className" | "style"
> &
  VariantProps<typeof searchVariants>;
