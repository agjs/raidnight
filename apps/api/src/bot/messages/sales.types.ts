// Selling an item as a raid: the vote, its result, and the buyer. Pure: the payload holds all the words.
export interface ISaleFacts {
  itemName: string;
  price: number;
  raidName: string;
  raidId: string;
}
