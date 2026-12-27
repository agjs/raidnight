/**
 * The sign that something is under way: a ring that turns. A control shows it while its action runs, in the place of
 * its icon. Its look is closed: no `className`, no `style`. It says nothing to a screen reader; the control that
 * holds it is `aria-busy`.
 */
import { spinnerVariants } from "./Spinner.constants";
import type { ISpinnerProps } from "./Spinner.types";

export function Spinner({ size }: ISpinnerProps) {
  return (
    <svg
      className={spinnerVariants({ size })}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={3}
      strokeLinecap='round'
      aria-hidden='true'
    >
      <circle cx='12' cy='12' r='9' opacity='.25' />
      <path d='M21 12a9 9 0 0 0-9-9' />
    </svg>
  );
}

export default Spinner;
