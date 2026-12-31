export const COPY = {
  hide: "Hide as owned",
  restore: "Unmark owned",
  hideLabel: (name: string) => `Hide ${name} as owned`,
  restoreLabel: (name: string) => `Unmark ${name} as owned`,
  heldForYou: "Held for you",
  heldFor: "Held for",
  holdRemoved: (itemName: string) => `The hold on ${itemName} is removed.`
} as const;
