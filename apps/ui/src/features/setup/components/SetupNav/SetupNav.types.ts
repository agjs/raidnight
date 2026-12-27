/**
 * The forward button: Continue moves on a step, Finish leaves the flow for the calendar, or for the raid when a
 * raid link brought the player here.
 */
export type ISetupForwardView =
  | { kind: "continue"; onClick: () => void }
  | { kind: "finish"; toRaid: boolean; onClick: () => void };

export interface ISetupNavView {
  /** Null on the first step, where there is nothing to go back to. */
  onBack: (() => void) | null;
  forward: ISetupForwardView;
}

export interface ISetupNavProps {
  view: ISetupNavView;
}
