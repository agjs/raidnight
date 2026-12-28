import { describe, expect, test } from "bun:test";
import {
  helpReply,
  raidsList,
  cancelPick,
  statusReply,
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

  const bosses = Array.from({ length: 13 }, (_, index) => `Boss ${index + 1}`);
  const status = (
    standing: "in" | "out" | "free" | "busy",
    plan: { role: string; play: string[]; sit: string[] } | null
  ) =>
    statusReply({
      raidId: "7",
      name: "Hyjal Summit",
      startsAt: 1767225600000,
      site,
      standing,
      plan,
    }).content;

  test("the status reply says the role and counts the bosses in one sentence", () => {
    expect(status("in", { role: "Ranged", play: bosses, sit: [] })).toBe(
      "**Hyjal Summit**, <t:1767225600:F>. You are signed up as **Ranged**, on all 13 bosses."
    );
    expect(
      status("in", {
        role: "Ranged",
        play: bosses.slice(2),
        sit: bosses.slice(0, 2),
      })
    ).toBe(
      "**Hyjal Summit**, <t:1767225600:F>. You are signed up as **Ranged**, on 11 of 13 bosses. You sit out Boss 1 and Boss 2."
    );
    expect(
      status("in", {
        role: "Healer",
        play: bosses.slice(5),
        sit: bosses.slice(0, 5),
      })
    ).toContain("on 8 of 13 bosses. You sit out 5 bosses.");
  });

  test("the status reply without a place, or with no boss yet, stays one line", () => {
    expect(status("in", null)).toBe(
      "**Hyjal Summit**, <t:1767225600:F>. You are signed up."
    );
    expect(status("in", { role: "Tank", play: [], sit: [] })).toContain(
      "You are signed up as **Tank**, with no boss yet."
    );
    expect(status("out", { role: "Tank", play: bosses, sit: [] })).toContain(
      "You said you can't make it. Your place: **Tank**, on all 13 bosses."
    );
  });

  test("a raid in the list with many held items says how many", () => {
    const held = ["A", "B", "C", "D", "E"].map(
      (item) => `Held: ${item} for Rue`
    );
    const text = raidsList(
      [
        {
          raidId: "2",
          name: "Onyxia",
          startsAt: 0,
          standing: "in",
          counted: true,
          held,
        },
      ],
      site
    ).content;

    expect(text).toContain("Held: 5 items. The raid page lists them.");
    expect(text).not.toContain("Held: A for Rue");
  });
});
