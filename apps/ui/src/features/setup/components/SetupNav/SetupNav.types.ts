/** The forward button: Continue moves on a step, Finish leaves the flow for the calendar. */
export type ISetupForwardView =
  | { kind: "continue"; onClick: () => void }
  | { kind: "finish"; onClick: () => void };

export interface ISetupNavView {
  /** Null on the first step, where there is nothing to go back to. */
  onBack: (() => void) | null;
  forward: ISetupForwardView;
}

export interface ISetupNavProps {
  view: ISetupNavView;
}
