import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { clusterVariants, toolbarVariants } from "./Toolbar.constants";

type DivAttributes = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
>;

export type IToolbarProps = DivAttributes &
  VariantProps<typeof toolbarVariants>;

export type IToolbarToolsProps = DivAttributes;

export type IClusterProps = DivAttributes &
  VariantProps<typeof clusterVariants>;
