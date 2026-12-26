import { useCallback, useContext } from "react";

import type { IWhenFooterBound } from "@/features/lead/components/Organize/Organize.types";
import { WhenContext } from "@/features/lead/components/Organize/When/When.context";

/** The footer's view, with the close it was given bound into the confirm handler. */
export function useWhenFooter(close: () => void): IWhenFooterBound | null {
  const footer = useContext(WhenContext);
  const onConfirm = useCallback(() => {
    if (footer !== null) {
      footer.onConfirm(close);
    }
  }, [footer, close]);

  if (footer === null) {
    return null;
  }

  return {
    note: footer.note,
    confirmLabel: footer.confirmLabel,
    isDisabled: footer.isDisabled,
    onConfirm
  };
}
