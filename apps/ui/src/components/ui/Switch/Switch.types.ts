import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type { switchVariants } from "./Switch.constants";

export type ISwitchProps = Omit<
  ComponentProps<"button">,
  "className" | "style"
> &
  VariantProps<typeof switchVariants>;
