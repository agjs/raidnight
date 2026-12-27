/**
 * Every button in the app: pick a `variant` and a `size`. The looks are a closed set, so a button takes no
 * `className` and no `style`; its parent places it. A text button (`link`, `subtle`, `tip`) takes the size of the
 * text round it. `LinkButton` is the same set of looks on a link: `to` for a page of the app, `href` for any other.
 * A button shows for itself that its action is under way (a spinner, `aria-busy`, no second press): `usePress`
 * follows what the press started, so a screen passes no pending flag. A busy button looks and acts disabled.
 * `ButtonPicture` is a button drawn in an illustration: the same looks, nothing to press or focus.
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";
import { usePress } from "@/lib/press/Press.hooks";

import { Spinner } from "@/components/ui/Spinner/index";
import type { SpinnerSize } from "@/components/ui/Spinner/index";

import { buttonVariants, navButtonVariants } from "./Button.constants";
import type {
  ButtonSize,
  ButtonVariant,
  IButtonLook,
  IButtonPictureProps,
  IButtonProps,
  ILinkButtonProps,
  INavButtonProps
} from "./Button.types";

const TEXT_VARIANTS = new Set<ButtonVariant>(["link", "subtle", "tip"]);

function sizeFor(variant: ButtonVariant, size?: ButtonSize): ButtonSize {
  return size ?? (TEXT_VARIANTS.has(variant) ? "text" : "md");
}

function lookOf(
  { variant = "primary", size, wide }: IButtonLook,
  state: { on?: boolean; busy?: boolean } = {}
) {
  return cn(
    buttonVariants({ variant, size: sizeFor(variant, size), wide, ...state })
  );
}

const SPINNER_BY_SIZE: Partial<Record<ButtonSize, SpinnerSize>> = {
  hero: 26,
  icon: 17
};

const SPINNER_BY_VARIANT: Partial<Record<ButtonVariant, SpinnerSize>> = {
  primary: 15,
  steel: 15,
  quiet: 15,
  danger: 15,
  subtle: 14
};

/** The spinner is as large as the icon it stands in for, so the button keeps its width. */
function spinnerSizeOf({ variant = "primary", size }: IButtonLook) {
  return (
    SPINNER_BY_SIZE[sizeFor(variant, size)] ?? SPINNER_BY_VARIANT[variant] ?? 16
  );
}

export function Button({
  variant,
  size,
  wide,
  on,
  colour,
  disabled = false,
  type = "button",
  onClick,
  children,
  ...rest
}: IButtonProps) {
  const press = usePress(onClick);

  return (
    <button
      type={type}
      className={lookOf({ variant, size, wide }, { on, busy: press.spinning })}
      style={colour === undefined ? undefined : { color: colour }}
      aria-pressed={on}
      aria-busy={press.spinning ? true : undefined}
      disabled={press.spinning || disabled}
      onClick={press.onPress}
      {...rest}
    >
      {press.spinning ? (
        <Spinner size={spinnerSizeOf({ variant, size })} />
      ) : null}
      {children}
    </button>
  );
}

/** A link that looks like a button. While it is being opened it shows the spinner and takes no second click. */
export function LinkButton({
  variant,
  size,
  wide,
  to,
  href,
  onClick,
  children,
  ...rest
}: ILinkButtonProps) {
  const press = usePress(onClick);
  const shared = {
    className: lookOf({ variant, size, wide }, { busy: press.spinning }),
    onClick: press.onPress,
    "aria-busy": press.spinning ? true : undefined,
    "aria-disabled": press.spinning ? true : undefined,
    ...rest
  };
  const spinner = press.spinning ? (
    <Spinner size={spinnerSizeOf({ variant, size })} />
  ) : null;

  if (to !== undefined) {
    return (
      <Link to={to} {...shared}>
        {spinner}
        {children}
      </Link>
    );
  }

  return (
    <a href={href} {...shared}>
      {spinner}
      {children}
    </a>
  );
}

/** A button as an illustration shows it: its look only. It takes no pointer and no focus, and is hidden from readers. */
export function ButtonPicture({
  variant,
  size,
  children
}: IButtonPictureProps) {
  return (
    <span
      className={cn(lookOf({ variant, size }), "pointer-events-none")}
      aria-hidden='true'
    >
      {children}
    </span>
  );
}

/** The round previous and next button (the old `.nav`). */
export function NavButton({ size, type = "button", ...rest }: INavButtonProps) {
  return (
    <button type={type} className={navButtonVariants({ size })} {...rest} />
  );
}

export default Button;
