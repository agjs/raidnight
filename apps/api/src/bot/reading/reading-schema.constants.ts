import { COMMAND_NAMES } from "../handlers/commands.constants";

// The minutes a time may carry: times are read to the quarter of an hour.
export const QUARTER_STARTS = [0, 15, 30, 45] as const;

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
      enum: ["in", "out", "maybe"],
      description:
        "standing: in = can make it, out = can't make it, maybe = might make it (tentative)",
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
    from_minute: {
      type: "integer",
      enum: [...QUARTER_STARTS],
      description:
        "availability: minutes past from_hour, for a start on the quarter hour ('20:30' is hour 20, minute 30); 0 when none are given",
    },
    until_hour: {
      type: "integer",
      minimum: 0,
      maximum: 24,
      description:
        "availability: end hour, 0 to 24; the end is after the start",
    },
    until_minute: {
      type: "integer",
      enum: [...QUARTER_STARTS],
      description:
        "availability: minutes past until_hour ('23:30' is hour 23, minute 30); 0 when none are given",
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
