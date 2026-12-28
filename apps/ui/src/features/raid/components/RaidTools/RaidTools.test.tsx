import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidTools from "@/features/raid/components/RaidTools/RaidTools";

const noop = () => undefined;

describe("RaidTools", () => {
  test("links planners to the raid's organising page", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyInvite={null}
          onGear={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain('href="/organize?raid=r1"');
    expect(html).not.toContain("Copy invite link");
    expect(html).not.toContain("End raid");
  });

  test("a leader ends a raid in progress from here, as the last and main action", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyInvite={null}
          onGear={null}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("End raid</button>");
    expect(html.indexOf("Organize this raid")).toBeLessThan(
      html.indexOf("End raid")
    );
  });

  test("whoever has the community's invite can copy the link that opens this raid", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyInvite={noop}
          onGear={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Copy invite link</button>");
    // the main action stays last
    expect(html.indexOf("Copy invite link")).toBeLessThan(
      html.indexOf("Organize this raid")
    );
  });

  test("a leader sets the gear the raid asks for from here", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyInvite={null}
          onGear={noop}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Gear needed</button>");
    // the main action stays last
    expect(html.indexOf("Gear needed")).toBeLessThan(html.indexOf("End raid"));
  });
});
