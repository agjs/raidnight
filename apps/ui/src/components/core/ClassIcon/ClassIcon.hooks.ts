import type { CSSProperties } from "react";

import type { IClassIconProps } from "@/components/core/ClassIcon/ClassIcon.types";
import { classSpritePosition } from "@/components/core/ClassIcon/ClassIcon.utils";

/** The box and the sheet position of one class emblem. */
export function useClassIconStyle({
  cls,
  size = 28
}: IClassIconProps): CSSProperties {
  return {
    width: size,
    height: size,
    backgroundPosition: classSpritePosition(cls)
  };
}
