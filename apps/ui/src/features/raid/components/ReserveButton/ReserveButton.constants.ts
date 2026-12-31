export const COPY = {
  notFor: "Not for ",
  reserve: "Reserve",
  undo: "Reserved · undo",
  quickUndo: "Undo",
  undoLabel: (name: string) => `Undo reserve for ${name}`,
  failed: "Your reserves could not be updated.",
  full: "No picks left",
  locked: "Locked",
  reservedLocked: "Reserved · locked",
  removed: "Removed from your reserves.",
  reserved: "Reserved"
} as const;
