import type { CSSProperties } from "react";

import { professionIconStyle } from "@/components/core/ProfessionIcon/ProfessionIcon.utils";

export function useProfessionIconStyle(
  name: string,
  size: number
): CSSProperties {
  return professionIconStyle(name, size);
}
