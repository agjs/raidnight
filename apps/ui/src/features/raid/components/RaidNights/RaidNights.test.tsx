import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IBoss, IRaidNight } from "@/lib/raid/Raid.types";

import RaidNights from "@/features/raid/components/RaidNights/RaidNights";

const NIGHT: IRaidNight = {
  number: 1,
  earlier: null,
  later: null,
  canContinue: false
};

function bosses(down: number): IBoss[] {
  return [0, 1, 2].map((index) => ({
    name: `Boss ${String(index)}`,
    down: index < down,
    guideUrl: null,
    need: { tanks: 1, healers: 1, damage: 1 },
    parties: [],
    buffs: { assignments: [], options: [], duplicates: [], missing: [] },
    changes: []
  }));
}

const render = (night: IRaidNight, down = 0) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <RaidNights plan={{ night, bosses: bosses(down) }} />
    </MemoryRouter>
  );

describe("RaidNights", () => {
  test("a raid of one evening says nothing", () => {
    expect(render(NIGHT)).toBe("");
  });

  test("a first night links to the night that continues it", () => {
    const html = render({ ...NIGHT, later: { id: "b", date: "2027-01-03" } });

    expect(html).toContain('href="/raid/b"');
    expect(html).toContain("Continues");
    expect(html).not.toContain("Night 1");
  });

  test("a later night says which it is and how many bosses are down", () => {
    const second = {
      ...NIGHT,
      number: 2,
      earlier: { id: "a", date: "2027-01-01" }
    };

    expect(render(second, 2)).toContain(
      "Night 2: 2 of 3 bosses are already down"
    );
    expect(render(second, 1)).toContain("1 of 3 bosses is already down");
    expect(render(second, 0)).toContain("no boss is down yet");
    expect(render(second, 1)).toContain('href="/raid/a"');
  });
});
