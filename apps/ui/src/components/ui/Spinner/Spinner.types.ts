import type { VariantProps } from "class-variance-authority";

import type { spinnerVariants } from "./Spinner.constants";

export type SpinnerSize = NonNullable<
  VariantProps<typeof spinnerVariants>["size"]
>;

export interface ISpinnerProps {
  /** Its side in pixels: the size of the icon it stands in for. */
  size?: SpinnerSize;
}
