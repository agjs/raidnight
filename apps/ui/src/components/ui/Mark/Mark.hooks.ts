import { cn } from "@/lib/classnames/cn";

import { MARK_BASE, MARK_DOT } from "@/components/ui/Mark/Mark.constants";
import type { MarkTone } from "@/components/ui/Mark/Mark.types";

/** The class names of the mark; the tone sets the colour of its dot. */
export function useMarkClassName(tone: MarkTone): string {
  return cn(MARK_BASE, MARK_DOT[tone]);
}
