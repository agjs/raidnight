import { describe, expect, test } from "bun:test";
import { raidAnnounced, standingSaved } from "../../../src/bot/messages/raids";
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

const labels = (m: IOutMessage) => m.rows.flat().map((b) => b.label);

const BARROW_NAME = "Barrow Deeps";

describe("raids", () => {
  test("nobody is signed up by the announcement: it asks, with both answers, until the player has answered", () => {
    const free = raidAnnounced({
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      status: "confirmed",
      standing: "free",
      site,
    });

    expect(free.content).toContain("Your usual hours fit. Can you come?");
    expect(free.content).not.toContain("counted in");
    expect(free.content).toContain("<t:1767225600:F>");
    expect(ids(free)).toEqual(["st:3:in", "st:3:out"]);
    const busy = raidAnnounced({
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      status: "proposed",
      standing: "busy",
      site,
    });

    expect(ids(busy)).toEqual(["st:3:in", "st:3:out"]);
    expect(busy.content).toContain("outside your usual hours");
    expect(busy.content).toContain("proposed");
    const yes = raidAnnounced({
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      status: "confirmed",
      standing: "in",
      site,
    });

    expect(ids(yes)).toEqual(["st:3:out"]);
    expect(labels(yes)).toContain("Can't make it");
  });

  test("after a press the button offers the other answer", () => {
    const m = standingSaved({
      raidId: "3",
      name: BARROW_NAME,
      standing: "out",
      lateCancel: true,
      site,
    });

    expect(ids(m)).toEqual(["st:3:in"]);
    expect(m.content).toContain("late cancel");
  });
});
