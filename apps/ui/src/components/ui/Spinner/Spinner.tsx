/**
 * The sign that something is under way: two notched rings turning against each other at different speeds, as the
 * plates of an astrolabe do. A control shows it while its action runs, in the place of its icon. Its look is closed:
 * no `className`, no `style`. Alone it takes the colour of the text round it; a waiting control makes it brass. It
 * says nothing to a screen reader; the control that holds it is `aria-busy`.
 */
import { SPINNER_RING, spinnerVariants } from "./Spinner.constants";
import type { ISpinnerProps } from "./Spinner.types";

export function Spinner({ size }: ISpinnerProps) {
  return (
    <svg
      className={spinnerVariants({ size })}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      aria-hidden='true'
    >
      <circle
        className={SPINNER_RING.outer}
        cx='12'
        cy='12'
        r='9.5'
        strokeDasharray='20 3.6 32.49 3.6'
      />
      <circle
        className={SPINNER_RING.inner}
        cx='12'
        cy='12'
        r='4.5'
        strokeDasharray='22.27 6'
      />
    </svg>
  );
}

export default Spinner;
