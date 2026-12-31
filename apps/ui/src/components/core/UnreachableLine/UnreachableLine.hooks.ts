import type { IUnreachableLine } from "@/lib/reach/Reach.types";
import { unreachableLine } from "@/lib/reach/Reach.utils";

import type { IUnreachableLineProps } from "@/components/core/UnreachableLine/UnreachableLine.types";

/** The line in pieces; null when the bot reaches everyone. */
export function useUnreachableLine({
  reach
}: IUnreachableLineProps): IUnreachableLine | null {
  return unreachableLine(reach);
}
