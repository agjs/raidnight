export type IStandingAnswer = "in" | "out";

export interface IStandingResult {
  standing: IStandingAnswer;
  tentative: boolean;
  lateCancel: boolean;
  undoMinutes: number;
}

export interface IRosterEntry {
  benched: boolean;
}
