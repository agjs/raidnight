import { describe, expect, test } from "bun:test";

import { nightsView } from "@/features/raid/components/RaidNights/RaidNights.utils";

describe("nightsView", () => {
  test("a night in the middle links both ways, the earlier one first", () => {
    const view = nightsView({
      plan: {
        bosses: [],
        night: {
          number: 2,
          earlier: { id: "a", date: "2027-01-01" },
          later: { id: "c", date: "2027-01-04" },
          canContinue: false
        }
      }
    });

    expect(view?.links.map((link) => link.to)).toEqual(["/raid/a", "/raid/c"]);
  });

  test("a raid of one night has nothing to say", () => {
    expect(nightsView({ plan: { bosses: [] } })).toBeNull();
  });
});
