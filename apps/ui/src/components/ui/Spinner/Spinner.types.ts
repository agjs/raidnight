import type { VariantProps } from "class-variance-authority";

import type { SPINNER_KINDS, spinnerVariants } from "./Spinner.constants";

export type SpinnerSize = NonNullable<
  VariantProps<typeof spinnerVariants>["size"]
>;

/** Which drawing turns: `ring` is the one the app uses; the others are candidates to take its place. */
export type SpinnerKind = (typeof SPINNER_KINDS)[number];

/**
 * How strong the spinner is inside a busy control. `dim` fades with the control (what the app does today); `full`
 * keeps the control's own text colour at full strength while the rest fades; `brass` does the same in brass.
 */
export type SpinnerStrength = NonNullable<
  VariantProps<typeof spinnerVariants>["strength"]
>;

/** What a spinner looks like when it is not told: set once round a part of the page, never per control. */
export interface ISpinnerLook {
  kind: SpinnerKind;
  strength: SpinnerStrength;
}

export interface ISpinnerProps extends Partial<ISpinnerLook> {
  /** Its side in pixels: the size of the icon it stands in for. */
  size?: SpinnerSize;
}

export interface ISpinnerGlyphProps {
  kind: SpinnerKind;
  /** A name no other spinner on the page has, for the drawing that needs a mask. */
  maskId: string;
}
