/**
 * The muted line that goes with a heading. Its look is closed: no `className`, no `style`; `place` spaces it.
 */
import { subVariants } from "./Sub.constants";
import type { ISubProps } from "./Sub.types";

export function Sub({ as: Tag = "p", size, place, tone, ...rest }: ISubProps) {
  return <Tag className={subVariants({ size, place, tone })} {...rest} />;
}

export default Sub;
