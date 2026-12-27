import { COPY } from "@/features/setup/components/SetupNav/SetupNav.constants";
import type { ISetupNavProps } from "@/features/setup/components/SetupNav/SetupNav.types";

export interface ISetupNavModel {
  hasBack: boolean;
  isContinue: boolean;
  finishLabel: string;
}

/**
 * Which buttons the bar shows, so the markup only branches on plain flags.
 */
export function useSetupNav({ view }: ISetupNavProps): ISetupNavModel {
  return {
    hasBack: view.onBack !== null,
    isContinue: view.forward.kind === "continue",
    finishLabel:
      view.forward.kind === "finish" && view.forward.toRaid
        ? COPY.finishRaid
        : COPY.finish
  };
}
