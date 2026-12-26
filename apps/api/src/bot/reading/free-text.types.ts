import { type IReadingContext, type Reading } from "./reading.types";

// A reading the model made of a typed message, with the context it was made in.
export interface IInterpreted {
  reading: Exclude<Reading, { kind: "not_understood" }>;
  ctx: IReadingContext;
}
