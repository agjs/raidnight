export const COPY = {
  title: "Who are you looking for?",
  lead: "Wanted stands at the top of your page with large icons. Welcome comes in a line below it. No is not shown.",
  shortOf: "Your next raids are short of",
  contactTitle: "Show me as the one to whisper",
  contactBefore: "Your page then says: or whisper",
  contactAfter: "in the game.",
  contactNobody: "You play no character here yet.",
  contactOther: "Right now it names",
  save: "Save",
  saved: "Saved. Your page shows it now.",
  viewPage: "View the page"
} as const;

/** The three answers for a class and role, in the order they are shown. */
export const LEVEL_CHOICES = [
  { level: null, label: "No" },
  { level: "welcome", label: "Welcome" },
  { level: "wanted", label: "Wanted" }
] as const;

export const ROW_CLASS =
  "grid grid-cols-[minmax(130px,1fr)_repeat(3,minmax(0,1.6fr))] items-center gap-x-4 border-b border-hairline py-2.5 last:border-b-0 max-[900px]:grid-cols-1 max-[900px]:gap-y-2.5 max-[900px]:py-4";
