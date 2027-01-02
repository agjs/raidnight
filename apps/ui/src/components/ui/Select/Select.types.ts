import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type {
  selectOptionVariants,
  selectTriggerVariants
} from "./Select.constants";

type ButtonAttributes = Omit<ComponentProps<"button">, "className" | "style">;

export type ISelectTriggerProps = ButtonAttributes &
  VariantProps<typeof selectTriggerVariants>;

export type ISelectMenuProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
> & {
  /** Hangs the list from the trigger's right edge. */
  end?: boolean;
  wide?: boolean;
};

export type ISelectOptionProps = ButtonAttributes &
  VariantProps<typeof selectOptionVariants>;
