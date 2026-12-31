/**
 * The app's own pick-one-from-a-list (never the browser's `select`): `SelectTrigger` opens a `SelectMenu` of
 * `SelectOption`s. Their looks are closed: no `className`, no `style`.
 */
import { Popover } from "@/components/ui/Popover/index";

import {
  SELECT_MENU_WIDTH,
  WIDE_MENU_WIDTH,
  selectMenuVariants,
  selectOptionVariants,
  selectTriggerVariants
} from "./Select.constants";
import type {
  ISelectMenuProps,
  ISelectOptionProps,
  ISelectTriggerProps
} from "./Select.types";

export function SelectTrigger({
  open,
  wide,
  type = "button",
  ...rest
}: ISelectTriggerProps) {
  return (
    <button
      type={type}
      className={selectTriggerVariants({ open, wide })}
      aria-haspopup='listbox'
      aria-expanded={open ?? false}
      {...rest}
    />
  );
}

/** The list opens under its trigger (from its right edge with `end`), and stays inside the window. */
export function SelectMenu({ end, wide, ...rest }: ISelectMenuProps) {
  const width = wide === true ? WIDE_MENU_WIDTH : SELECT_MENU_WIDTH;

  return (
    <Popover
      as='span'
      width={width}
      placement={end === true ? "bottom-end" : "bottom-start"}
    >
      <span className={selectMenuVariants()} role='listbox' {...rest} />
    </Popover>
  );
}

export function SelectOption({
  on,
  type = "button",
  ...rest
}: ISelectOptionProps) {
  return (
    <button
      type={type}
      className={selectOptionVariants({ on })}
      role='option'
      aria-selected={on ?? false}
      {...rest}
    />
  );
}

export default SelectTrigger;
