/**
 * An on/off switch with its knob (the `i` inside it). Brass when on.
 * Its look is closed: no `className`, no `style`; the parent places it.
 */
import { switchVariants } from "./Switch.constants";
import type { ISwitchProps } from "./Switch.types";

export function Switch({ on, type = "button", ...rest }: ISwitchProps) {
  return <button type={type} className={switchVariants({ on })} {...rest} />;
}

export default Switch;
