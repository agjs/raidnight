import { describe, expect, test } from "bun:test";
import { interpretationConfirm } from "../../../src/bot/reading/free-text";
import {
  type IOutMessage,
  type Button,
} from "../../../src/clients/discord/discord-transport.types";

const ids = (m: IOutMessage) =>
  m.rows
    .flat()
    .filter(
      (b): b is Extract<Button, { kind: "action" }> => b.kind === "action"
    )
    .map((b) => b.id);

describe("free-text", () => {
  test("the typed-text confirmation is a button, never a save", () => {
    const ctx = {
      timeZone: "Europe/Copenhagen",
      nowMs: 0,
      weekDates: [],
      raids: [{ id: "6", name: "Onyxia's Lair", when: "Sat 26 Dec 20:00" }],
      today: "Thu 24 Dec, 10:00",
    };
    const m = interpretationConfirm({
      reading: { kind: "standing", raidId: "6", answer: "out" },
      ctx,
    });

    expect(ids(m)).toEqual(["st:6:out", "cm:help"]);

    const maybe = interpretationConfirm({
      reading: { kind: "standing", raidId: "6", answer: "maybe" },
      ctx,
    });

    expect(maybe.content).toContain("you are tentative for");
    expect(ids(maybe)).toEqual(["st:6:maybe", "cm:help"]);
  });
});
