import { describe, expect, test } from "bun:test";
import {
  spotOffer,
  replacementOffer,
  raidReminder,
} from "../../../src/bot/messages/spots";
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

describe("spots", () => {
  test("spot offer lists role, bosses played and sat out, guide links and the two buttons", () => {
    const m = spotOffer({
      raidId: "5",
      name: "Onyxia's Lair",
      startsAt: 1767225600000,
      site,
      plan: {
        role: "Healer",
        play: ["Onyxia", "Nefarian"],
        sit: ["Lower"],
        guides: [{ boss: "Onyxia", url: "https://guide/onyxia" }],
      },
    });

    expect(m.content).toContain("Role: **Healer**");
    expect(m.content).toContain("You play: Onyxia and Nefarian.");
    expect(m.content).toContain("You sit out: Lower.");
    expect(m.content).toContain("https://guide/onyxia");
    expect(labels(m)).toEqual(["Open the raid", "Can't make it"]);
  });

  test("replacement offer shows its time limit as a relative time and two answers", () => {
    const m = replacementOffer({
      offerId: "9",
      name: "Hyjal Summit",
      startsAt: 1767225600000,
      expiresAt: 1767200000000,
      role: "Ranged",
    });

    expect(m.content).toContain("<t:1767200000:R>");
    expect(ids(m)).toEqual(["ro:9:take", "ro:9:pass"]);
  });

  test("reminders name the player's bosses and show reserves only while they are open", () => {
    const m = raidReminder({
      hours: 1,
      raidId: "1",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      site,
      plan: null,
      reserves: { picked: 1, limit: 2 },
    });

    expect(m.content).toContain("about one hour");
    expect(m.content).toContain("Reserves: 1 of 2");
    const none = raidReminder({
      hours: 24,
      raidId: "1",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      site,
      plan: null,
      reserves: null,
    });

    expect(none.content).not.toContain("Reserves");
  });
});
