/**
 * The forward button: Continue moves on a step, Later moves on from the times step with no times set (the
 * player's own choice, so they are not asked again), and Finish leaves the flow for the calendar, or for the raid
 * when a raid link brought the player here.
 */
export type ISetupForwardView =
  | { kind: "continue"; onClick: () => void }
  | { kind: "later"; onClick: () => void }
  | { kind: "finish"; toRaid: boolean; onClick: () => void };

export interface ISetupNavView {
  /** Null on the first step, where there is nothing to go back to. */
  onBack: (() => void) | null;
  forward: ISetupForwardView;
}

export interface ISetupNavProps {
  view: ISetupNavView;
}
