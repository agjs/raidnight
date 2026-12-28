/** What scoring one character found: its score, and the worn items the item table does not know. */
export interface IScoredCharacter {
  score: number | null;
  unknownItemIds: number[];
}
