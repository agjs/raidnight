/**
 * One setting on one line: `SetRow` holds a `SetText` (a `SetName` and any `SetHint` under it) and then the control.
 * Their look is closed: no `className`, no `style`.
 */
import {
  setHintVariants,
  setNameVariants,
  setRowVariants,
  setTextVariants
} from "./SetRow.constants";
import type {
  ISetRowLabelProps,
  ISetRowProps,
  ISetTextProps
} from "./SetRow.types";

export function SetRow({ first, ...rest }: ISetRowProps) {
  return <div className={setRowVariants({ first })} {...rest} />;
}

/** The same row as a label, for a setting whose control is one input: a press on its words reaches the input. */
export function SetRowLabel({ first, ...rest }: ISetRowLabelProps) {
  return <label className={setRowVariants({ first })} {...rest} />;
}

export function SetText(props: ISetTextProps) {
  return <span className={setTextVariants()} {...props} />;
}

export function SetName(props: ISetTextProps) {
  return <b className={setNameVariants()} {...props} />;
}

export function SetHint(props: ISetTextProps) {
  return <small className={setHintVariants()} {...props} />;
}

export default SetRow;
