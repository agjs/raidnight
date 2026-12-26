/**
 * A labelled control: `Field` is the label wrapped round its text and an `Input` or a `Textarea`; `FieldGroup` is
 * the same look round a control that is not one input (a row of choices); `FieldHint` is the dim line under it.
 * `Input` is a text box, or with `variant='number'` the small number box. `Label` is a plain label.
 * Their look is closed: no `className`, no `style`; the parent spaces them.
 */
import {
  fieldHintVariants,
  fieldVariants,
  inputVariants,
  textareaVariants
} from "./Field.constants";
import type {
  IFieldGroupProps,
  IFieldHintProps,
  IFieldProps,
  IInputProps,
  ILabelProps,
  ITextareaProps
} from "./Field.types";

export function Field(props: IFieldProps) {
  return <label className={fieldVariants()} {...props} />;
}

export function FieldGroup(props: IFieldGroupProps) {
  return <div className={fieldVariants()} {...props} />;
}

export function Label(props: ILabelProps) {
  return <label {...props} />;
}

export function Input({ variant = "text", type, ...rest }: IInputProps) {
  const typeOrOwn = type ?? (variant === "number" ? "number" : undefined);

  return (
    <input type={typeOrOwn} className={inputVariants({ variant })} {...rest} />
  );
}

export function Textarea(props: ITextareaProps) {
  return <textarea className={textareaVariants()} {...props} />;
}

export function FieldHint(props: IFieldHintProps) {
  return <span className={fieldHintVariants()} {...props} />;
}

export default Field;
