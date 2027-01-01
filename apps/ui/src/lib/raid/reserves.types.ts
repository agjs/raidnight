/** What the button for one item does: reserve it, undo a pick, or say why it cannot. */
export type ReserveAction = "reserve" | "undo" | "full" | "locked";

/** One entry of a list that names it more than once (a double reserve), with how many times it was named. */
export interface ITimes<T> {
  entry: T;
  times: number;
}
