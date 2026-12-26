import { MAX_TEXT } from "./reading.constants";
import { type IReadingContext } from "./reading.types";

// The message the model reads: the time, the dates and raids it may choose from, and the player's text in tags.
export function userPrompt(text: string, context: IReadingContext): string {
  const raidLines =
    context.raids.length > 0
      ? context.raids
          .map((raid) => `- id ${raid.id}: ${raid.name}, ${raid.when}`)
          .join("\n")
      : "(no planned raids)";
  const dayLines = context.weekDates.map((date) => `- ${date}`).join("\n");
  // A message cannot close its own tag early.
  const safeText = text.slice(0, MAX_TEXT).replace(/<\/?message>/gi, "[tag]");

  return [
    `Now: ${context.today}. The player's time zone is ${context.timeZone}.`,
    "Dates this week the player can change (the only dates for availability):",
    dayLines === "" ? "(none left this week)" : dayLines,
    "Upcoming planned raids (the only raid ids for standing):",
    raidLines,
    "",
    "<message>",
    safeText,
    "</message>",
  ].join("\n");
}
