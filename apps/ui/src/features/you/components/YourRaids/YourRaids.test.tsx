import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { YourRaidsView } from "@/features/you/components/YourRaids/YourRaids";
import { COPY } from "@/features/you/components/YourRaids/YourRaids.constants";
import type { IYourRaidsView } from "@/features/you/components/YourRaids/YourRaids.types";

const NONE: IYourRaidsView = {
  page: {
    character: {
      firstName: "Ana",
      surname: "Dawn",
      region: "EU",
      faction: "Horde",
      cls: "Warrior",
      spec: "Warrior/protection",
      secondSpec: null
    },
    usualMinutes: 0,
    attended: { attended: 0, of: 0 },
    benchedCount: 0,
    noShows: 0,
    lateCancels: 0,
    messagesOff: false,
    gear: { score: 0, roleAverage: 0, role: "tank" },
    past: [],
    decisions: []
  },
  nextRaids: [],
  hasNoRaids: true,
  pastRows: [],
  hasPast: false,
  decisions: [],
  hasDecisions: false,
  openDecision: null,
  onCloseDecision: () => undefined
};

describe("YourRaidsView", () => {
  test("a player with nothing planned is told so and sees the record", () => {
    const html = renderToStaticMarkup(<YourRaidsView view={NONE} />);

    expect(html).toContain(COPY.noRaidYet);
    expect(html).toContain("priorities use when a raid is full");
    expect(html).toContain("Raids attended");
    expect(html).not.toContain(COPY.pastRaids);
  });
});
