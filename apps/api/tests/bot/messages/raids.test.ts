import { describe, expect, test } from "bun:test";
import {
  raidAnnounced,
  raidDeclined,
  raidGearNeeded,
  raidRemoved,
  raidSigned,
  raidStandby,
  standingSaved,
} from "../../../src/bot/messages/raids";
import { gearStandingRows } from "../../../src/lib/gear/gear-bar";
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

    expect(free.content).toContain("It fits your availability. Can you come?");
    expect(free.content).not.toContain("counted in");
    expect(free.content).toContain("<t:1767225600:F>");
    expect(ids(free)).toEqual(["st:3:in", "st:3:maybe", "st:3:out"]);
    const busy = raidAnnounced({
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      status: "proposed",
      standing: "busy",
      site,
    });

    expect(ids(busy)).toEqual(["st:3:in", "st:3:maybe", "st:3:out"]);
    expect(busy.content).toContain("outside your availability");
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

  test("a later night of a raid says which night it is and how far the raid has come", () => {
    const view = {
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      site,
      progress: { night: 2, down: 5, bosses: 8, before: 1767052800000 },
    };
    const asked = raidAnnounced({
      ...view,
      status: "confirmed",
      standing: "free",
    });
    const signed = raidSigned({ ...view, settlesAt: null });

    for (const message of [asked, signed]) {
      expect(message.content).toContain(
        "Night 2: 5 of 8 bosses are already down."
      );
      expect(message.card?.lines).toContainEqual({
        label: "Night 2",
        value: "5 of 8 bosses are already down",
      });
    }
  });

  test("a later night says it continues the night before, by its weekday", () => {
    const message = raidAnnounced({
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      site,
      status: "confirmed",
      standing: "free",
      timeZone: "Europe/Copenhagen",
      progress: { night: 2, down: 5, bosses: 8, before: 1767052800000 },
    });

    expect(message.content).toContain("continues:");
    expect(message.card?.note).toBe("Continues Tuesday's raid");
  });

  test("a call for players says which roles the raid needs", () => {
    const view = {
      raidId: "3",
      name: BARROW_NAME,
      startsAt: 1767225600000,
      site,
      status: "confirmed" as const,
      standing: "busy" as const,
      missing: "1 tank and 2 healers",
    };
    const plain = raidAnnounced(view);
    const later = raidAnnounced({
      ...view,
      progress: { night: 2, down: 5, bosses: 8, before: 1767052800000 },
    });

    expect(plain.content).toContain("needs 1 tank and 2 healers:");
    expect(plain.card?.note).toBe("Players needed");
    expect(later.content).toContain(
      "continues and needs 1 tank and 2 healers:"
    );
    expect(later.card?.lines).toContainEqual({
      label: "Needed",
      value: "1 tank and 2 healers",
    });
    expect(labels(later)).toContain("Can't make it");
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

  const base = {
    raidId: "3",
    name: BARROW_NAME,
    startsAt: 1767225600000,
    site,
  };
  const WHEN = { label: "When", value: "<t:1767225600:F>" };

  test("a card row holds one idea: a late cancel and the time to take it back are two rows", () => {
    const card = raidDeclined({
      ...base,
      lateCancel: true,
      undoMinutes: 15,
    }).card;

    expect(card?.lines).toEqual([
      WHEN,
      { label: "Late cancel", value: "It starts soon and you had a place" },
      { label: "A slip?", value: "Your place is kept for 15 minutes" },
    ]);
    expect(raidDeclined(base).card?.lines).toEqual([WHEN]);
  });

  test("the standby card says where the player stands and what happens next, a row each", () => {
    const m = raidStandby({ ...base, role: "ranged player" });

    expect(m.card?.lines).toEqual([
      WHEN,
      { label: "Your place", value: "None open for a ranged player yet" },
      { label: "Next", value: "You are asked at once if one opens" },
    ]);
    expect(m.content).toContain("If one opens you are asked at once.");
  });

  test("the removal card gives each fact its own row", () => {
    const m = raidRemoved({
      ...base,
      by: "Vexa",
      reason: "Too many healers",
      kept: true,
    });

    expect(m.card?.lines).toEqual([
      WHEN,
      { label: "Reason", value: "Too many healers" },
      { label: "Your record", value: "It does not count against you" },
      { label: "Coming back", value: "Only a leader can add you back" },
      { label: "Reserves", value: "Soft reserves and holds are kept" },
    ]);
    expect(
      raidRemoved({ ...base, by: "Vexa", reason: null, kept: false }).card
        ?.lines
    ).toHaveLength(3);
  });

  test("the gear card does not repeat what the raid asks for: it says where the player stands and what to do", () => {
    const bar = {
      name: "0.5 set or equal",
      score: 780,
      about: "Best dungeon gear",
    };
    const card = (gear: { score: number | null; verified: boolean }) =>
      raidGearNeeded({
        ...base,
        needs: "Needs: 0.5 set or equal · gear score 780",
        why: "the long sentence",
        rows: gearStandingRows({ bar, gear }),
      }).card;

    expect(card({ score: 762, verified: true })?.lines).toEqual([
      WHEN,
      { label: "Your gear", value: "Gear score 762, under the 780 asked for" },
      { label: "Next", value: "A leader can let you in anyway" },
    ]);
    expect(card({ score: null, verified: false })?.lines?.slice(1)).toEqual([
      { label: "Your gear", value: "Not on record yet" },
      {
        label: "Next",
        value: "Verify with Battle.net on your profile, or ask a leader",
      },
    ]);
    expect(card({ score: null, verified: true })?.lines?.slice(1)).toEqual([
      { label: "Your gear", value: "Not read from the game yet" },
      { label: "Next", value: "Try again a little later, or ask a leader" },
    ]);
  });
});
