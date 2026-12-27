/** What a press does to its control: nothing, taking no second press, or also showing the spinner. */
export type PressPhase = "idle" | "busy" | "spinning";

/** As much of a mutation as a press needs: whether it is still under way. */
export interface IPressMutation {
  state: { status: string };
}

export interface IPressCacheEvent {
  type: string;
  mutation?: IPressMutation;
}

/** As much of TanStack Query's mutation cache as a press needs: it says when a mutation starts and changes. */
export interface IPressCache {
  subscribe: (listener: (event: IPressCacheEvent) => void) => () => void;
}

/** What a press needs from the browser, so it can be tested with a clock and a window of its own. */
export interface IPressDeps {
  now: () => number;
  /** Runs `run` after `ms`; the returned function cancels it. */
  later: (run: () => void, ms: number) => () => void;
  /** Where `beforeunload` and `pageshow` are heard: the window. Null where there is none. */
  page: () => Pick<
    EventTarget,
    "addEventListener" | "removeEventListener"
  > | null;
}

/** One control's "my press is still being carried out" state, kept outside React so it can be tested alone. */
export interface IPressStore {
  phase: () => PressPhase;
  /**
   * Runs the control's handler and follows what it started. False when an earlier press is still under way: the
   * handler is then not run.
   */
  press: (run: () => unknown, cache: IPressCache | null) => boolean;
  subscribe: (listener: () => void) => () => void;
  /** Stops following and listening, when the control goes away. */
  dispose: () => void;
}

/** What a pressable control gets from `usePress`. */
export interface IPress<T extends HTMLElement> {
  /** Show the spinner and take no press. */
  spinning: boolean;
  /** The control's `onClick`. */
  onPress: (event: React.MouseEvent<T>) => void;
}
