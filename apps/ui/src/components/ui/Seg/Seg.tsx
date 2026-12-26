/**
 * A choice between a few short options. `Seg` is the frame of a switch and `SegButton` one option of it;
 * `Chip` is an option that stands on its own, as a pill. Their look is closed: no `className`, no `style`.
 */
import { chipVariants, segButtonVariants, segVariants } from "./Seg.constants";
import type { IChipProps, ISegButtonProps, ISegProps } from "./Seg.types";

export function Seg({ role = "group", ...rest }: ISegProps) {
  return <div role={role} className={segVariants()} {...rest} />;
}

export function SegButton({
  on,
  size,
  type = "button",
  ...rest
}: ISegButtonProps) {
  return (
    <button type={type} className={segButtonVariants({ on, size })} {...rest} />
  );
}

export function Chip({ on, type = "button", ...rest }: IChipProps) {
  return <button type={type} className={chipVariants({ on })} {...rest} />;
}

export default Seg;
