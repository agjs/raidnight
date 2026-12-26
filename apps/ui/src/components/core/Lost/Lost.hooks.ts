import type { ReactNode } from "react";

import { hasContent } from "@/components/ui/Empty/Empty.utils";

export interface ILostView {
  showActions: boolean;
}

/** Whether the dead end has a way back to show. */
export function useLostView(children: ReactNode): ILostView {
  return { showActions: hasContent(children) };
}
