import type { ComponentProps, ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { ButtonAttributes } from "@/components/ui/Button/index";

import type { tileVariants } from "./Tile.constants";

export type TileVariant = NonNullable<
  VariantProps<typeof tileVariants>["variant"]
>;

export interface ITileLook {
  variant?: TileVariant;
  /** The chosen tile. */
  on?: boolean;
  /** The colour from the game's data (a class colour) that tints a `choice` tile. */
  colour?: string;
}

export type ITileProps = ButtonAttributes & ITileLook;

export type ITileBoxProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> &
  ITileLook;

export type ITileImageProps = Omit<
  ComponentProps<"img">,
  "className" | "style"
> & {
  on?: boolean;
};
