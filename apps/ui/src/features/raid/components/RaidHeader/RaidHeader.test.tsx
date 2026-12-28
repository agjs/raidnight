import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import RaidHeader from "@/features/raid/components/RaidHeader/RaidHeader";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;
const plan: IRaidPlan = {
  raid: {
    id: "r1",
    key: "bwl",
    name: "Test raid",
    size: 20,
    date: "2026-01-02",
    start: "19:00",
    end: null,
    status: "proposed",
    settled: false,
    settles: null,
    canReopen: false,
    shortage: null,
    leaderName: "Lead",
    guideUrl: null,
    requires: []
  },
  fillSummary: "",
  bosses: [],
  players: [],
  bench: [],
  holds: [],
  yourStanding: "free"
};

describe("RaidHeader", () => {
  test("names a raid without a time and hides answers once played", () => {
    const html = renderToStaticMarkup(
      <RaidHeader
        plan={plan}
        characterName='Ann'
        played
        live={false}
        standing='ask'
        hasStepper={false}
        hasPrevious={false}
        hasNext={false}
        onPrevious={noop}
        onNext={noop}
        isAnswerPending={false}
        onCantMakeIt={noop}
        onAnswerIn={noop}
        onAnswerOut={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h1>Test raid</h1>");
    expect(html).toContain("<b>No time set yet</b> · 20 players");
    expect(html).not.toContain("pf-acts");
    expect(html).not.toContain("raid-step");
  });

  test("offers no answer once the raid is being played", () => {
    const ahead = { ...plan, yourStanding: "in" as const };
    const render = (live: boolean) =>
      renderToStaticMarkup(
        <RaidHeader
          plan={ahead}
          characterName='Ann'
          played={false}
          live={live}
          standing='in'
          hasStepper={false}
          hasPrevious={false}
          hasNext={false}
          onPrevious={noop}
          onNext={noop}
          isAnswerPending={false}
          onCantMakeIt={noop}
          onAnswerIn={noop}
          onAnswerOut={noop}
        />
      );

    expect(render(false)).toContain("Can&#x27;t make it");
    expect(render(true)).not.toContain("Can&#x27;t make it");
  });

  test("a player a leader removed reads who and why, and gets no answer buttons", () => {
    const removed = {
      ...plan,
      yourStanding: "out" as const,
      yourRemoval: { by: "Vexa", reason: "Too many healers tonight" }
    };
    const html = renderToStaticMarkup(
      <RaidHeader
        plan={removed}
        characterName='Ann'
        played={false}
        live={false}
        standing='out'
        hasStepper={false}
        hasPrevious={false}
        hasNext={false}
        onPrevious={noop}
        onNext={noop}
        isAnswerPending={false}
        onCantMakeIt={noop}
        onAnswerIn={noop}
        onAnswerOut={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("Vexa removed you from this raid.");
    expect(html).toContain("Reason: Too many healers tonight");
    expect(html).not.toContain("Put me back in");
    expect(html).not.toContain("You said you can't make it");
  });
});
