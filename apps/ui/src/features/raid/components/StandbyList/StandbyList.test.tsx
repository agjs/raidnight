import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import StandbyList from "@/features/raid/components/StandbyList/StandbyList";

const noop = () => undefined;

const WAITING: IRosterPlayer = {
  id: "c1",
  name: "Brakk",
  cls: "Warrior",
  role: "tank",
  isYou: false,
  protectedBoss: null,
  slots: ["out", "out"]
};

describe("StandbyList", () => {
  test("shows nothing while nobody waits", () => {
    expect(
      renderToStaticMarkup(
        <StandbyList players={[]} edit={null} onProfile={noop} />
      )
    ).toBe("");
  });

  test("counts and names the players on standby", () => {
    const html = renderToStaticMarkup(
      <StandbyList players={[WAITING]} edit={null} onProfile={noop} />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("On standby · 1");
    expect(html).toContain("Brakk");
  });
});
