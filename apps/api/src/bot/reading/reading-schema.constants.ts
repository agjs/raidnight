import { COMMAND_NAMES } from "../handlers/commands.constants";

// The schema the model fills in. The server validates again; nothing here is trusted on its own.
export const READING_SCHEMA: {
  type: "object";
  properties: Record<string, unknown>;
  required: string[];
  additionalProperties: false;
} = {
  type: "object",
  properties: {
    kind: {
      type: "string",
      enum: ["standing", "availability", "command", "not_understood"],
    },
    raid_id: {
      type: "string",
      description:
        "standing: the id of one of the listed raids, exactly as listed",
    },
    answer: {
      type: "string",
      enum: ["in", "out"],
      description: "standing: in = can make it, out = can't make it",
    },
    date: {
      type: "string",
      description: "availability: one of the listed dates, YYYY-MM-DD",
    },
    not_free: {
      type: "boolean",
      description:
        "availability: true when the player is not free at all that day",
    },
    from_hour: {
      type: "integer",
      minimum: 0,
      maximum: 23,
      description: "availability: start hour, 0 to 23, in the player's zone",
    },
    until_hour: {
      type: "integer",
      minimum: 1,
      maximum: 24,
      description: "availability: end hour, 1 to 24, after from_hour",
    },
    command: {
      type: "string",
      enum: [...COMMAND_NAMES],
      description: "command: the bot command that answers the question",
    },
  },
  required: ["kind"],
  additionalProperties: false,
};
