import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type {
  ButtonAttributes,
  LinkAttributes,
  LinkTarget
} from "@/components/ui/Button/index";

import type {
  rowBoxVariants,
  rowNameVariants,
  rowVariants
} from "./Row.constants";

export type RowVariant = NonNullable<
  VariantProps<typeof rowVariants>["variant"]
>;

export interface IRowLook {
  variant?: RowVariant;
  /** The chosen or open row. */
  on?: boolean;
  /** The shorter `menu` row of a popup. */
  compact?: boolean;
}

export type IRowProps = ButtonAttributes &
  IRowLook & {
    /** A `radio` row of which any number can be chosen: it is then a checkbox. */
    multiple?: boolean;
    /** The colour of the row's text, from the data: a class's colour. */
    colour?: string;
  };

export type IRowLinkProps = LinkAttributes & IRowLook & LinkTarget;

export type IRowBoxProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> &
  VariantProps<typeof rowBoxVariants>;

export type IRowTextProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "className" | "style"
>;

export type IRowNameProps = IRowTextProps &
  VariantProps<typeof rowNameVariants>;
