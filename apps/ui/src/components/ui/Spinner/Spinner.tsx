/**
 * The sign that something is under way. A control shows it while its action runs, in the place of its icon. Its look
 * is closed: no `className`, no `style`; `kind` picks the drawing and `strength` how it stands in a busy control,
 * and both come from `SpinnerLookContext` when they are not given, so the controls pass neither. It says nothing to
 * a screen reader; the control that holds it is `aria-busy`.
 */
import { spinnerVariants } from "./Spinner.constants";
import { SpinnerGlyph } from "./Spinner.glyphs";
import { useSpinnerView } from "./Spinner.hooks";
import type { ISpinnerProps } from "./Spinner.types";

export function Spinner({ size, kind, strength }: ISpinnerProps) {
  const view = useSpinnerView({ kind, strength });

  return (
    <svg
      className={spinnerVariants({
        size,
        kind: view.kind,
        strength: view.strength
      })}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <SpinnerGlyph kind={view.kind} maskId={view.maskId} />
    </svg>
  );
}

export default Spinner;
