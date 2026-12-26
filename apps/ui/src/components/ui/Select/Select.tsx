/**
 * The app's own pick-one-from-a-list (never the browser's `select`): `SelectTrigger` opens a `SelectMenu` of
 * `SelectOption`s. Their looks are closed: no `className`, no `style`.
 */
import {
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
  type = "button",
  ...rest
}: ISelectTriggerProps) {
  return (
    <button
      type={type}
      className={selectTriggerVariants({ open })}
      aria-haspopup='listbox'
      aria-expanded={open ?? false}
      {...rest}
    />
  );
}

export function SelectMenu({ end, ...rest }: ISelectMenuProps) {
  return (
    <span className={selectMenuVariants({ end })} role='listbox' {...rest} />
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
