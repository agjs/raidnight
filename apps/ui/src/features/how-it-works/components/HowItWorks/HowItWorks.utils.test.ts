import { describe, expect, test } from "bun:test";

import {
  COPY,
  MOMENTS
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import {
  dayAndClock,
  lineKey,
  nextStepOf,
  threadOf
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.utils";

describe("nextStepOf", () => {
  test("a visitor is sent to sign in, inside this router", () => {
    expect(nextStepOf(false)).toEqual({
      label: COPY.signIn,
      note: COPY.signInNote,
      to: "/signin",
      href: null
    });
  });

  test("a player is sent to the start page as a page load, which opens their community", () => {
    expect(nextStepOf(true)).toEqual({
      label: COPY.openRaids,
      note: null,
      to: null,
      href: "/"
    });
  });
});

test("a line of a message is known by its words", () => {
  expect(
    lineKey([
      { text: "Role: ", strong: false },
      { text: "Healer", strong: true }
    ])
  ).toBe("Role: Healer");
});

describe("dayAndClock", () => {
  test("writes the day out and keeps the hour", () => {
    expect(dayAndClock("Mon 08:00")).toEqual({ day: "Monday", clock: "08:00" });
    expect(dayAndClock("Sun 18:40")).toEqual({ day: "Sunday", clock: "18:40" });
  });

  test("keeps a day it does not know as it is written", () => {
    expect(dayAndClock("Soon 10:00")).toEqual({ day: "Soon", clock: "10:00" });
  });
});

describe("threadOf", () => {
  const thread = threadOf(MOMENTS);

  test("keeps the week in order, three notes among four messages", () => {
    expect(thread.map((entry) => entry.kind)).toEqual([
      "note",
      "note",
      "message",
      "message",
      "note",
      "message",
      "message"
    ]);
    expect(thread.map((entry) => entry.place)).toEqual([0, 1, 0, 1, 2, 2, 3]);
  });

  test("shows a message answered with its main answer, and one with none unanswered", () => {
    const tapped = thread.flatMap((entry) =>
      entry.kind === "message" ? [entry.tapped] : []
    );

    expect(tapped).toEqual([
      "Nothing changed",
      "I can make it",
      undefined,
      "Take the spot"
    ]);
  });
});
