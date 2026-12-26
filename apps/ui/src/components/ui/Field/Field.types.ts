import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type { inputVariants } from "./Field.constants";

export type IFieldProps = Omit<ComponentProps<"label">, "className" | "style">;

export type IFieldGroupProps = Omit<
  ComponentProps<"div">,
  "className" | "style"
>;

export type ILabelProps = Omit<ComponentProps<"label">, "className" | "style">;

export type IInputProps = Omit<ComponentProps<"input">, "className" | "style"> &
  VariantProps<typeof inputVariants>;

export type ITextareaProps = Omit<
  ComponentProps<"textarea">,
  "className" | "style"
>;

export type IFieldHintProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
>;
