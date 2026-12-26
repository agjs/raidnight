import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { sectionTitleVariants } from "./SectionTitle.constants";

export type SectionTitleTag = "h2" | "h3" | "div";

export type ISectionTitleProps = Omit<
  ComponentPropsWithoutRef<"h2">,
  "className" | "style"
> &
  VariantProps<typeof sectionTitleVariants> & {
    as?: SectionTitleTag;
  };

export type ISectionCountProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "className" | "style"
>;
