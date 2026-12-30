/** Where the player stands: signed up, said no, or still to be asked. */
export type RaidStanding = "in" | "out" | "ask";

export interface IAnswerActionsProps {
  raidId: string;
  standing: RaidStanding;
  /** The viewer's yes is tentative: the sure yes is offered in place of the tentative one. */
  tentative: boolean;
  /** The line-up is settled: a sure yes can no longer be made tentative by the player. */
  settled: boolean;
  /** The character cannot walk into this raid yet: only the tentative yes is offered, never the sure one. */
  sureYesBlocked?: boolean;
  isPending: boolean;
  onCantMakeIt: () => void;
  onAnswerIn: () => void;
  onAnswerOut: () => void;
}
