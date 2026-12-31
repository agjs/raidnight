import { describe, expect, test } from "bun:test";
import {
  planWords,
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

const HYJAL_NAME = "Hyjal Summit";

const HYJAL = [
  "Bandalar",
  "Old Gloomlurker",
  "Chillhowl",
  "Khalith the Dreadspinner",
  "Well of Sorrow",
  "Amethrax",
  "Anara Chillwind",
  "Rage Winterchill",
  "Kaz'rogal the Doomhoof",
  "Azgalor the Pit Lord",
  "Lilian the Hollow",
  "Vaelgor Emberwing",
  "Archimonde the Defiler",
];

describe("spots", () => {
  test("spot offer names a few bosses played and sat out, and has the two buttons", () => {
    const m = spotOffer({
      raidId: "5",
      name: "Onyxia's Lair",
      startsAt: 1767225600000,
      site,
      plan: {
        role: "Healer",
        play: ["Onyxia", "Nefarian"],
        sit: ["Lower"],
      },
    });

    expect(m.content).toContain("Role: **Healer**");
    expect(m.content).toContain("You play: Onyxia and Nefarian.");
    expect(m.content).toContain("You sit out: Lower.");
    // fight guides are on the raid page, not in the message
    expect(m.content).not.toContain("http");
    expect(m.card?.lines).toEqual([
      { label: "Role", value: "Healer" },
      { label: "You play", value: "Onyxia and Nefarian" },
      { label: "You sit out", value: "Lower" },
    ]);
    expect(labels(m)).toEqual(["Open the raid", "Can't make it"]);
  });

  test("a player on every boss of a long raid reads a count, never the list", () => {
    const m = raidReminder({
      hours: 24,
      raidId: "1",
      name: HYJAL_NAME,
      startsAt: 1767225600000,
      site,
      plan: { role: "Ranged", play: HYJAL, sit: [] },
      reserves: null,
    });

    expect(m.card?.lines).toEqual([
      { label: "Role", value: "Ranged" },
      { label: "You play", value: "all 13 bosses" },
    ]);
    expect(m.content).toContain("Role: **Ranged**.\nYou play: all 13 bosses.");
    expect(m.content).not.toContain("Bandalar");
  });

  test("a day-before reminder says today once the raid is on the reader's own day", () => {
    const input = {
      hours: 24 as const,
      raidId: "1",
      name: HYJAL_NAME,
      startsAt: 1767225600000,
      site,
      plan: null,
      reserves: null,
    };

    expect(raidReminder(input).card?.title).toBe(`${HYJAL_NAME} is tomorrow`);
    expect(raidReminder({ ...input, today: true }).card?.title).toBe(
      `${HYJAL_NAME} is today`
    );
  });

  test("a few sit-outs are named; the bosses played are counted", () => {
    const m = spotOffer({
      raidId: "5",
      name: HYJAL_NAME,
      startsAt: 1767225600000,
      site,
      plan: { role: "Ranged", play: HYJAL.slice(2), sit: HYJAL.slice(0, 2) },
    });

    expect(m.card?.lines).toEqual([
      { label: "Role", value: "Ranged" },
      { label: "You play", value: "11 of 13 bosses" },
      { label: "You sit out", value: "Bandalar and Old Gloomlurker" },
    ]);
    expect(m.content).toContain("You play: 11 of 13 bosses.");
    expect(m.content).toContain("You sit out: Bandalar and Old Gloomlurker.");
  });

  test("more than three sit-outs are counted, and three or fewer bosses played are named", () => {
    expect(
      planWords({ role: "Melee", play: HYJAL.slice(5), sit: HYJAL.slice(0, 5) })
    ).toEqual({
      play: "8 of 13 bosses",
      sit: "5 bosses",
    });
    expect(
      planWords({ role: "Melee", play: HYJAL.slice(0, 2), sit: HYJAL.slice(2) })
    ).toEqual({
      play: "Bandalar and Old Gloomlurker",
      sit: "11 bosses",
    });
    expect(planWords({ role: "Melee", play: [], sit: HYJAL })).toEqual({
      play: null,
      sit: "13 bosses",
    });
    // a raid of one boss names it
    expect(planWords({ role: "Melee", play: ["Onyxia"], sit: [] })).toEqual({
      play: "Onyxia",
      sit: null,
    });
  });

  test("more than three held items are one line with the count", () => {
    const held = ["A", "B", "C", "D"].map((item) => `Held: ${item} for Rue`);
    const m = spotOffer({
      raidId: "5",
      name: HYJAL_NAME,
      startsAt: 1767225600000,
      site,
      plan: { role: "Ranged", play: HYJAL, sit: [] },
      held,
    });

    expect(m.card?.lines?.filter((line) => line.label === "Held")).toEqual([
      { label: "Held", value: "4 items. The raid page lists them." },
    ]);
    const few = spotOffer({
      raidId: "5",
      name: HYJAL_NAME,
      startsAt: 1767225600000,
      site,
      plan: { role: "Ranged", play: HYJAL, sit: [] },
      held: held.slice(0, 3),
    });

    expect(
      few.card?.lines?.filter((line) => line.label === "Held")
    ).toHaveLength(3);
    expect(few.content).toContain("Held: C for Rue");
  });

  test("replacement offer shows its time limit as a relative time and two answers", () => {
    const m = replacementOffer({
      offerId: "9",
      name: HYJAL_NAME,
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
