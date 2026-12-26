export const COPY = {
  sold: "Sold",
  forSale: "For sale",
  separator: " · ",
  soldTo: (name: string) => `Sold to ${name}. `,
  aBuyer: "a buyer",
  youAreBuying: "You are buying it and have a spot in the raid. ",
  isBuying: (name: string) => `${name} is buying it and joins the raid. `,
  votedToSell: "The raid voted to sell it. The buyer gets a spot in the raid. ",
  ifItDrops: "If it drops, the leader loots it and trades it for the gold.",
  buyFor: "Buy for "
} as const;
