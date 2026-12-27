import { useContext, useId } from "react";

import { SpinnerLookContext } from "./Spinner.context";
import type { ISpinnerGlyphProps, ISpinnerLook } from "./Spinner.types";

interface ISpinnerView extends ISpinnerLook, ISpinnerGlyphProps {}

/** The look a spinner has: what it was given, or else what the part of the page round it says. */
export function useSpinnerView(given: Partial<ISpinnerLook>): ISpinnerView {
  const look = useContext(SpinnerLookContext);
  const maskId = useId();

  return {
    kind: given.kind ?? look.kind,
    strength: given.strength ?? look.strength,
    maskId
  };
}
