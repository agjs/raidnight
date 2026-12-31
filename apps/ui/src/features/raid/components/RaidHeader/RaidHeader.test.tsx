import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import RaidHeader from "@/features/raid/components/RaidHeader/RaidHeader";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  // the answer buttons save through a query client, so every render has one
  return renderMarkup(
    <QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>
  ).replace(/ class="[^"]*"/g, "");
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
  test("offers no answer to a player whose character cannot enter the raid, and all of them once it can", () => {
    const entry = (finished: boolean) => ({
      name: "Amulet",
      start: "",
      progress: { finished, questsDone: 3, questsTotal: 14, checkedAt: "" }
    });
    const render = (finished: boolean) =>
      renderToStaticMarkup(
        <RaidHeader
          raidId='r1'
          plan={{ ...plan, entry: entry(finished) }}
          characterName='Ann'
          played={false}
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
      );

    expect(render(false)).not.toContain("I can make it");
    expect(render(false)).not.toContain("Tentative");
    expect(render(true)).toContain("I can make it");
  });

  test("names a raid without a time and hides answers once played", () => {
    const html = renderToStaticMarkup(
      <RaidHeader
        raidId='r1'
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
    expect(html).toContain("<b>No time set yet</b>");
    expect(html).not.toContain("pf-acts");
    expect(html).not.toContain("raid-step");
  });

  test("offers no answer once the raid is being played", () => {
    const ahead = { ...plan, yourStanding: "in" as const };
    const render = (live: boolean) =>
      renderToStaticMarkup(
        <RaidHeader
          raidId='r1'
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
        raidId='r1'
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

  const BAR = {
    name: "0.5 set or equal",
    score: 780,
    about: "Best dungeon gear, with some epics"
  };
  const MINE = {
    name: "Ann",
    score: 762,
    itemLevel: 61.4,
    verified: true,
    verdict: "below" as const,
    letIn: false,
    asked: false
  };

  const renderWithGear = (
    mine: typeof MINE | { verdict: "ok" } | { letIn: true },
    standing: "ask" | "in"
  ) =>
    renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <RaidHeader
          raidId='r1'
          plan={{
            ...plan,
            yourStanding: standing === "in" ? "in" : "free",
            gear: { bar: BAR, mine: { ...MINE, ...mine }, below: [] }
          }}
          characterName='Ann'
          played={false}
          live={false}
          standing={standing}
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
      </QueryClientProvider>
    ).replaceAll("<!-- -->", "");

  test("everyone reads what the raid asks for; a player under it reads their score in place of the answer buttons", () => {
    const html = renderWithGear(MINE, "ask");

    expect(html).toContain("Needs: 0.5 set or equal · gear score 780");
    expect(html).toContain("Ann has gear score 762 · this raid needs 780");
    expect(html).toContain("Ask to join</button>");
    expect(html).not.toContain("Sign up");
  });

  test("a player whose gear is enough, or whom a leader let in, answers as ever", () => {
    const enough = renderWithGear({ verdict: "ok" }, "ask");
    const letIn = renderWithGear({ letIn: true }, "ask");

    // a bar the player clears is settled, so the heading does not repeat it
    expect(enough).not.toContain("Needs: 0.5 set or equal");
    expect(enough).not.toContain("this raid needs 780");
    expect(enough).not.toContain("Ask to join");
    expect(letIn).not.toContain("Ask to join");
  });

  test("a player who signed up before the bar keeps their place and their buttons", () => {
    const html = renderWithGear(MINE, "in");

    expect(html).not.toContain("Ask to join");
    expect(html).toContain("Can&#x27;t make it");
  });
});
