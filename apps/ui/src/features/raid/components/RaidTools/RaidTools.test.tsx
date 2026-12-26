import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidTools from "@/features/raid/components/RaidTools/RaidTools";

const noop = () => undefined;

describe("RaidTools", () => {
  test("links planners to the raid's organising page", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools raidId='r1' canOrganize onOpenAddon={noop} />
      </MemoryRouter>
    );

    expect(html).toContain('href="/organize?raid=r1"');
  });
});
