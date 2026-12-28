import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IMyPage } from "@/features/you/You.types";
import { Facts } from "@/features/you/components/Facts/Facts";
import { recordFacts } from "@/features/you/components/Facts/Facts.utils";

const NEW_PLAYER: IMyPage = {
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
};

describe("recordFacts", () => {
  test("a new player sees dashes, not zeros", () => {
    const values = recordFacts(NEW_PLAYER).map((f) => f.value);

    expect(values).toEqual(["–", "–", "–", "–", "–"]);
  });

  test("gear says how far above the others it is", () => {
    const page: IMyPage = {
      ...NEW_PLAYER,
      attended: { attended: 3, of: 4 },
      gear: { score: 500, roleAverage: 480, role: "tank" }
    };
    const gear = recordFacts(page)[4];

    expect(gear?.text).toBe("20 above the other tanks.");
    expect(recordFacts(page)[0]?.value).toBe("3 of 4");
  });
});

describe("Facts", () => {
  test("renders each fact with its label", () => {
    const html = renderToStaticMarkup(<Facts page={NEW_PLAYER} />);

    expect(html).toContain("Raids attended");
    expect(html).toContain("Late cancellations");
  });
});
