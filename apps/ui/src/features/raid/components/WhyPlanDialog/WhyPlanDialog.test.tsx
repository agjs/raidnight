import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import WhyPlanDialog from "@/features/raid/components/WhyPlanDialog/WhyPlanDialog";

const ignoreClose = () => undefined;

const PLAN = {
  raid: { name: "Test Raid", leaderName: "Lead" },
  fillSummary: "25 of 25",
  bosses: [{}, {}],
  players: [{ isYou: true, slots: ["out", "tank"] }]
} as unknown as IRaidPlan;

describe("WhyPlanDialog", () => {
  test("says how many bosses the reader sits out", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <WhyPlanDialog
          plan={PLAN}
          priorities={undefined}
          onClose={ignoreClose}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Test Raid · led by Lead");
    expect(html).toContain("You sit out <b>1</b> of 2 bosses.");
    expect(html).not.toContain("set this raid to");
  });
});
