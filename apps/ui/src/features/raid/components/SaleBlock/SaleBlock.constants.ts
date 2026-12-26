export const COPY = {
  withdrawn: "The proposal is withdrawn.",
  buyerCleared: "The buyer is cleared.",
  noLongerForSale: (itemName: string) => `${itemName} is no longer for sale.`,
  buying: (itemName: string, price: string) =>
    `You are buying ${itemName} for ${price}.`,
  markedSold: (itemName: string) => `${itemName} marked as sold.`
} as const;
