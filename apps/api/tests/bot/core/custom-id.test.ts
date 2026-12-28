import { describe, expect, test } from "bun:test";
import {
  cid,
  clockArg,
  clockId,
  parseCid,
  intArg,
  dateArg,
  MAX_CUSTOM_ID,
} from "../../../src/bot/core/custom-id";
import { helpReply } from "../../../src/bot/messages/commands";
import { weeklyCheck, untilPicker } from "../../../src/bot/messages/weekly";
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

describe("custom-id", () => {
  test("encode and parse round-trip", () => {
    const id = cid("st", 42, "in");

    expect(id).toBe("st:42:in");
    expect(parseCid(id)).toEqual({ code: "st", args: ["42", "in"] });
  });
  test("refuses ids over Discord's limit and bad codes", () => {
    expect(() => cid("cm", "x".repeat(MAX_CUSTOM_ID))).toThrow();
    expect(parseCid("ST:1")).toBeNull();
    expect(parseCid("")).toBeNull();
    expect(parseCid("x".repeat(101))).toBeNull();
  });
  test("integer and date arguments are checked", () => {
    expect(intArg("12")).toBe(12);
    expect(intArg("1.5")).toBeNull();
    expect(intArg("-1")).toBeNull();
    expect(dateArg("2026-12-24")).toBe("2026-12-24");
    expect(dateArg("24/12")).toBeNull();
  });

  test("a time is four digits, hours then minutes; one or two digits is a whole hour from an older button", () => {
    expect(clockId(22 * 60 + 30)).toBe("2230");
    expect(clockId(15)).toBe("0015");
    expect(clockId(25 * 60 + 15)).toBe("2515");
    expect(clockArg("2230")).toBe(1350);
    expect(clockArg("0015")).toBe(15);
    expect(clockArg("2700")).toBe(1620);
    expect(clockArg("19")).toBe(1140);
    expect(clockArg("7")).toBe(420);
    expect(clockArg("2275")).toBeNull();
    expect(clockArg("223")).toBeNull();
    expect(clockArg("22:30")).toBeNull();
    expect(clockArg(undefined)).toBeNull();
  });

  test("every button id fits Discord's limit", () => {
    const all = [
      helpReply(),
      weeklyCheck([{ day: "Mon", from: 1, until: 2 }], site),
      untilPicker({ date: "2026-12-24", label: "x" }, 0),
    ];

    for (const m of all) {
      for (const id of ids(m)) {
        expect(id.length).toBeLessThanOrEqual(MAX_CUSTOM_ID);
      }
    }
  });
});
