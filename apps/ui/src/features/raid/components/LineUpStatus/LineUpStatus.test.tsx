import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import LineUpStatus from "@/features/raid/components/LineUpStatus/LineUpStatus";

const raid: IRaidInfo = {
  id: "r1",
  key: "bwl",
  name: "Test raid",
  size: 20,
  date: "2026-01-02",
  start: "19:00",
  end: null,
  status: "confirmed",
  settled: true,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lead",
  guideUrl: null,
  requires: []
};

describe("LineUpStatus", () => {
  test("says a settled line-up is final", () => {
    expect(renderToStaticMarkup(<LineUpStatus raid={raid} />)).toContain(
      "This line-up is final"
    );
  });

  test("renders nothing before the time is confirmed", () => {
    expect(
      renderToStaticMarkup(
        <LineUpStatus raid={{ ...raid, status: "proposed" }} />
      )
    ).toBe("");
  });
});
