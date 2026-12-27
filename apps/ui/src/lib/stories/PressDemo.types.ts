/**
 * What a story's press starts: a mutation of about two seconds, one that is done at once, one that fails, or a
 * promise the handler returns with no mutation at all. `stuck` never ends, so a story can stand in the loading
 * state for as long as it is looked at.
 */
export type PressDemoKind = "slow" | "instant" | "fails" | "promise" | "stuck";

export type PressDemoStatus = "idle" | "pending" | "success" | "error";

export interface IPressDemo {
  /** The control's `onClick`. For the `promise` kind what it returns is a promise, which the control follows. */
  onPress: () => unknown;
  /** How many times the handler ran: a press that was ignored does not count. */
  runs: number;
  status: PressDemoStatus;
  /** One line that says both, for under the control. */
  note: string;
}
