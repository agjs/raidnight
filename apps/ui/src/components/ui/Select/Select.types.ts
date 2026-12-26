import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type {
  selectMenuVariants,
  selectOptionVariants,
  selectTriggerVariants
} from "./Select.constants";

type ButtonAttributes = Omit<ComponentProps<"button">, "className" | "style">;

export type ISelectTriggerProps = ButtonAttributes &
  VariantProps<typeof selectTriggerVariants>;

export type ISelectMenuProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
> &
  VariantProps<typeof selectMenuVariants>;

export type ISelectOptionProps = ButtonAttributes &
  VariantProps<typeof selectOptionVariants>;
