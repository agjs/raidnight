import { describe, expect, test } from "bun:test";
import { attendanceAsk, bossAsk } from "../../../src/bot/messages/raid-asks";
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

const BARROW_NAME = "Barrow Deeps";

describe("raid-asks", () => {
  test("attendance and boss requests have their buttons", () => {
    expect(
      ids(attendanceAsk({ raidId: "4", name: "X", startsAt: 1767225600000 }))
    ).toEqual(["at:4:y", "at:4:n"]);
    expect(
      ids(
        bossAsk({
          requestId: "8",
          from: "Wren",
          bossName: "Umbrinoth",
          raidName: BARROW_NAME,
        })
      )
    ).toEqual(["br:8:y", "br:8:n"]);
  });
});
