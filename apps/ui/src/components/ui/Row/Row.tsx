/**
 * Every row that can be pressed: pick a `variant`. `Row` is a button, `RowLink` the same row as a link, and `RowBox`
 * a row of a list that is not pressed, with `RowText`, `RowName` and `RowMeta` for its words. The looks are a closed
 * set: no `className`, no `style`. A row says what it is to a screen reader by its variant: a `radio` row is a radio
 * (a checkbox with `multiple`), a `nav` row a pressed button, a `rail` row the current one. A row whose press is
 * still being carried out shows a spinner at its end and takes no second press (see `usePress`).
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";
import { usePress } from "@/lib/press/Press.hooks";

import { Spinner } from "@/components/ui/Spinner/index";

import {
  rowBoxVariants,
  rowMetaVariants,
  rowNameVariants,
  rowTextVariants,
  rowVariants
} from "./Row.constants";
import type {
  IRowBoxProps,
  IRowLinkProps,
  IRowNameProps,
  IRowProps,
  IRowTextProps,
  RowVariant
} from "./Row.types";

function stateOf(variant: RowVariant, on: boolean, multiple: boolean) {
  if (variant === "radio") {
    return { role: multiple ? "checkbox" : "radio", "aria-checked": on };
  }

  if (variant === "nav") {
    return { "aria-pressed": on };
  }

  if (variant === "rail" && on) {
    return { "aria-current": true };
  }

  return {};
}

export function Row({
  variant = "list",
  on = false,
  compact,
  multiple = false,
  colour,
  disabled = false,
  type = "button",
  onClick,
  children,
  ...rest
}: IRowProps) {
  const { spinning, onPress } = usePress(onClick);

  return (
    <button
      type={type}
      className={cn(rowVariants({ variant, on, compact, busy: spinning }))}
      style={colour === undefined ? undefined : { color: colour }}
      aria-busy={spinning ? true : undefined}
      disabled={spinning || disabled}
      onClick={onPress}
      {...stateOf(variant, on, multiple)}
      {...rest}
    >
      {children}
      {spinning ? <Spinner /> : null}
    </button>
  );
}

export function RowLink({
  variant = "list",
  on = false,
  compact,
  to,
  href,
  ...rest
}: IRowLinkProps) {
  const className = cn(rowVariants({ variant, on, compact }));

  if (to !== undefined) {
    return <Link className={className} to={to} {...rest} />;
  }

  return <a className={className} href={href} {...rest} />;
}

export function RowBox({ align, ...rest }: IRowBoxProps) {
  return <div className={rowBoxVariants({ align })} {...rest} />;
}

export function RowText(props: IRowTextProps) {
  return <span className={rowTextVariants()} {...props} />;
}

export function RowName({ size, ...rest }: IRowNameProps) {
  return <b className={rowNameVariants({ size })} {...rest} />;
}

export function RowMeta(props: IRowTextProps) {
  return <small className={rowMetaVariants()} {...props} />;
}

export default Row;
