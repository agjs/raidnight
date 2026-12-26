import type { CSSProperties } from "react";

import type { ICrestProps } from "@/components/core/Crest/Crest.types";
import { crestSpritePosition } from "@/components/core/Crest/Crest.utils";

/** The box and the sheet position of one community crest. */
export function useCrestStyle({
  crest,
  size = 40
}: ICrestProps): CSSProperties {
  return {
    width: size,
    height: size,
    backgroundPosition: crestSpritePosition(crest)
  };
}
