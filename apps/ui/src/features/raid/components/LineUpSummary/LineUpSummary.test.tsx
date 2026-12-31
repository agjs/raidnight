import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import { LineUpSummary } from "@/features/raid/components/LineUpSummary/LineUpSummary";

const noop = () => undefined;

test("says who is coming by role, and offers the full line-up", () => {
  const plan = {
    raid: { size: 10 },
    players: [
      {
        id: "1",
        name: "Brakk",
        cls: "Warrior",
        role: "tank",
        isYou: false,
        protectedBoss: null,
        slots: []
      }
    ],
    bench: []
  } satisfies Pick<IRaidPlan, "players" | "bench"> & { raid: { size: number } };
  const html = renderToStaticMarkup(
    <LineUpSummary plan={plan} onOpen={noop} />
  );

  expect(html).toContain("1 for 10 places");
  expect(html).toContain("Brakk");
  expect(html).toContain("See the line-up boss by boss");
});
