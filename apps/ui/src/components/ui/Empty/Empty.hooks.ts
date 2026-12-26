import type { ReactNode } from "react";

import { hasContent } from "@/components/ui/Empty/Empty.utils";

export interface IEmptyView {
  showText: boolean;
  showActions: boolean;
}

/** Which of the optional parts an empty state has to show. */
export function useEmptyView(
  children: ReactNode,
  actions: ReactNode
): IEmptyView {
  return {
    showText: hasContent(children),
    showActions: hasContent(actions)
  };
}
