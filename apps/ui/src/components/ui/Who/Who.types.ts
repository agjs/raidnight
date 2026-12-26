import type { ComponentPropsWithoutRef, ReactNode } from "react";

import type { VariantProps } from "class-variance-authority";

import type { whoVariants } from "./Who.constants";

type SpanAttributes = Omit<
  ComponentPropsWithoutRef<"span">,
  "className" | "style"
>;

export type IWhoProps = SpanAttributes &
  VariantProps<typeof whoVariants> & {
    /** The picture at the start: a face, a class icon, a crest. */
    picture: ReactNode;
  };

export type IWhoTextProps = SpanAttributes;
