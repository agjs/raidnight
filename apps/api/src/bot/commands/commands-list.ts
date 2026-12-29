import { type ICommandSpec } from "../../clients/discord/discord-transport.types";

export const COMMANDS: ICommandSpec[] = [
  { name: "raids", description: "Planned raids and your status" },
  { name: "status", description: "Your spot for the next raid" },
  { name: "reserves", description: "Your reserve picks" },
  { name: "availability", description: "The days you can usually raid" },
  { name: "why", description: "Why your plan looks like this" },
  { name: "cancel", description: "Tell us you can't make a raid" },
  { name: "messages", description: "Stop or start messages from the bot" },
  { name: "help", description: "What the bot can do" },
];
