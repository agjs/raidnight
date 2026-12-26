/** Where the player stands: signed up, said no, or still to be asked. */
export type RaidStanding = "in" | "out" | "ask";

export interface IAnswerActionsProps {
  standing: RaidStanding;
  isPending: boolean;
  onCantMakeIt: () => void;
  onAnswerIn: () => void;
  onAnswerOut: () => void;
}
