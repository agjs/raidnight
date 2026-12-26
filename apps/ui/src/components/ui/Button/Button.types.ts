import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type { buttonVariants, navButtonVariants } from "./Button.constants";

/** A button's own attributes, without the two that would restyle it from outside. */
export type ButtonAttributes = Omit<
  ComponentProps<"button">,
  "className" | "style"
>;

/** A link's own attributes, without the two that would restyle it and without its target. */
export type LinkAttributes = Omit<
  ComponentProps<"a">,
  "className" | "style" | "href"
>;

/** Where a link goes: `to` is a page of the app, `href` any other address. Exactly one of them. */
export type LinkTarget =
  { to: string; href?: undefined } | { href: string; to?: undefined };

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export type ButtonVariant = NonNullable<ButtonVariantProps["variant"]>;

export type ButtonSize = NonNullable<ButtonVariantProps["size"]>;

export interface IButtonLook {
  variant?: ButtonVariant;
  size?: ButtonSize;
  wide?: boolean;
  /**
   * The button's action is under way: a spinner takes the place of its icon, the button says it is busy and takes
   * no second press, and its width does not change. A button works this out for itself from what its press
   * started (see `usePress`); pass `loading` only for what a press cannot see, such as leaving for another site.
   */
  loading?: boolean;
}

export type IButtonProps = ButtonAttributes &
  IButtonLook & {
    /** A toggle's pressed state: it sets the pressed look and `aria-pressed`. */
    on?: boolean;
    /** The colour from the game's data (an item's quality) a `tip` name is written in. */
    colour?: string;
  };

export type ILinkButtonProps = LinkAttributes & IButtonLook & LinkTarget;

export type INavButtonProps = ButtonAttributes &
  VariantProps<typeof navButtonVariants>;
