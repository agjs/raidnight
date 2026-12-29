import type { SkeletonVariant } from "@/components/ui/Skeleton/index";

/** `screen` is the whole window before there is a frame; the others are the outline's own. */
export type LoadingVariant = SkeletonVariant | "screen";

export interface ILoadingProps {
  variant?: LoadingVariant;
}

/** As much of TanStack Query as the wait needs: how many requests have no data yet, and when that may have changed. */
export interface ILoadingSource {
  waiting: () => number;
  subscribe: (listener: () => void) => () => void;
}

export interface ILoadingDeps {
  /** Runs `run` after `ms`; the returned function cancels it. */
  later: (run: () => void, ms: number) => () => void;
}

/** One answer for the whole app to "has data been on its way long enough to say so?", kept outside React. */
export interface ILoadingWatch {
  isShown: () => boolean;
  subscribe: (listener: () => void) => () => void;
}

export interface IScreenProps {
  /** The page itself, when the frame is not drawn by the route table. Without it, the page the address names. */
  children?: React.ReactNode;
}
