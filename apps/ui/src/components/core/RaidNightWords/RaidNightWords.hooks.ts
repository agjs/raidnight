import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import type { IWordmark } from "@/components/core/RaidNightWords/RaidNightWords.types";

/** The name and the line under it that every page of the planner opens with. */
export function useWordmark(): IWordmark {
  return { name: SHELL_COPY.wordmark, tagline: SHELL_COPY.tagline };
}
