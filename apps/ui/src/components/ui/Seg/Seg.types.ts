import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { ButtonAttributes } from "@/components/ui/Button/index";

import type { chipVariants, segButtonVariants } from "./Seg.constants";

export type ISegProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
>;

export type ISegButtonProps = ButtonAttributes &
  VariantProps<typeof segButtonVariants>;

export type IChipProps = ButtonAttributes & VariantProps<typeof chipVariants>;
