/**
 * Every button in the app: pick a `variant` and a `size`. The looks are a closed set, so a button takes no
 * `className` and no `style`; its parent places it. A text button (`link`, `subtle`, `tip`) takes the size of the
 * text round it. `LinkButton` is the same set of looks on a link: `to` for a page of the app, `href` for any other.
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";

import { buttonVariants, navButtonVariants } from "./Button.constants";
import type {
  ButtonSize,
  ButtonVariant,
  IButtonLook,
  IButtonProps,
  ILinkButtonProps,
  INavButtonProps
} from "./Button.types";

const TEXT_VARIANTS = new Set<ButtonVariant>(["link", "subtle", "tip"]);

function sizeFor(variant: ButtonVariant, size?: ButtonSize): ButtonSize {
  return size ?? (TEXT_VARIANTS.has(variant) ? "text" : "md");
}

function lookOf({ variant = "primary", size, wide }: IButtonLook, on = false) {
  return cn(
    buttonVariants({ variant, size: sizeFor(variant, size), wide, on })
  );
}

export function Button({
  variant,
  size,
  wide,
  on,
  colour,
  type = "button",
  ...rest
}: IButtonProps) {
  return (
    <button
      type={type}
      className={lookOf({ variant, size, wide }, on)}
      style={colour === undefined ? undefined : { color: colour }}
      aria-pressed={on}
      {...rest}
    />
  );
}

/** A link that looks like a button. */
export function LinkButton({
  variant,
  size,
  wide,
  to,
  href,
  ...rest
}: ILinkButtonProps) {
  const className = lookOf({ variant, size, wide });

  if (to !== undefined) {
    return <Link className={className} to={to} {...rest} />;
  }

  return <a className={className} href={href} {...rest} />;
}

/** The round previous and next button (the old `.nav`). */
export function NavButton({ size, type = "button", ...rest }: INavButtonProps) {
  return (
    <button type={type} className={navButtonVariants({ size })} {...rest} />
  );
}

export default Button;
