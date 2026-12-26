import { describe, expect, test } from "bun:test";
import {
  helpReply,
  raidsList,
  cancelPick,
} from "../../../src/bot/messages/commands";
import {
  type IOutMessage,
  type Button,
} from "../../../src/clients/discord/discord-transport.types";

const site = "https://planner.example";

const ids = (m: IOutMessage) =>
  m.rows
    .flat()
    .filter(
      (b): b is Extract<Button, { kind: "action" }> => b.kind === "action"
    )
    .map((b) => b.id);

describe("commands", () => {
  test("help, lists and cancel are controls, not walls of text", () => {
    expect(ids(helpReply())).toEqual(["cm:raids", "cm:status", "cm:times"]);
    expect(raidsList([], site).content).toBe("No raids are planned yet.");
    expect(
      ids(
        cancelPick([
          {
            raidId: "2",
            name: "Onyxia",
            startsAt: 0,
            standing: "in",
            counted: true,
          },
        ])
      )
    ).toEqual(["st:2:out"]);
  });
});
