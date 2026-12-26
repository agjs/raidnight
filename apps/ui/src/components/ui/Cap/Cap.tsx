/**
 * A section label in brass capitals. Its look is closed: no `className`, no `style`. `gap` and `lead` set the room
 * under and above it.
 */
import { capVariants } from "./Cap.constants";
import type { ICapProps } from "./Cap.types";

export function Cap({ as: Tag = "div", gap, lead, tone, ...rest }: ICapProps) {
  return <Tag className={capVariants({ gap, lead, tone })} {...rest} />;
}

export default Cap;
