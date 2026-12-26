export const COPY = {
  voteTitle: "Vote: sell for ",
  proposes: " proposes selling it.",
  yes: " yes",
  noVotes: (count: number) => `, ${count.toString()} no`,
  itNeeds: ". It needs ",
  ofTheRaids: " of the raid's ",
  players: " players.",
  sellQuestion: (itemName: string) => `Sell ${itemName}?`,
  sellIt: "Sell it",
  keepIt: "Keep it",
  withdraw: "Withdraw the proposal"
} as const;
