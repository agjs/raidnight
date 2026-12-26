import type { IRaidLine } from "./commands.types";

export const STATE: Record<IRaidLine["standing"], string> = {
  in: "You are signed up.",
  out: "You said you can't make it.",
  free: "Your usual hours fit. Can you come?",
  busy: "Outside your usual hours. Can you come anyway?",
};
