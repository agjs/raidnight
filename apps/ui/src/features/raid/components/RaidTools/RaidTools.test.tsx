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
          onCopyLink={null}
          onRun={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain('href="/organize?raid=r1"');
    expect(html).not.toContain("Copy raid link");
    expect(html).not.toContain("End raid");
  });

  test("a leader ends a raid in progress from here, as the last and main action", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={null}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("End raid</button>");
    expect(html.indexOf("Organize this raid")).toBeLessThan(
      html.indexOf("End raid")
    );
  });

  test("a leader copies the raid's own link from here", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize
          onOpenAddon={noop}
          onCopyLink={noop}
          onRun={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Copy raid link</button>");
    // the main action stays last
    expect(html.indexOf("Copy raid link")).toBeLessThan(
      html.indexOf("Organize this raid")
    );
  });

  test("a member gets the raid's link and none of the leader's tools", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize={false}
          onOpenAddon={null}
          onCopyLink={noop}
          onRun={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Copy raid link</button>");
    expect(html).not.toContain("Addon");
    expect(html).not.toContain("Organize this raid");
  });

  test("a leader opens the raid's drawer from here, before the end button", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          raidId='r1'
          canOrganize={false}
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={noop}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Run this raid</button>");
    // the main action stays last
    expect(html.indexOf("Run this raid")).toBeLessThan(
      html.indexOf("End raid")
    );
  });
});
