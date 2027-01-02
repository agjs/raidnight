import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidTools from "@/features/raid/components/RaidTools/RaidTools";

const noop = () => undefined;

describe("RaidTools", () => {
  test("a helper sees the addon and nothing a leader does", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={null}
          onSplit={null}
          onCall={null}
          onContinue={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain('aria-label="Raid tools"');
    expect(html).not.toContain("Organize");
    expect(html).not.toContain("Copy raid link");
    expect(html).not.toContain("End raid");
  });

  test("a leader ends a raid in progress from here, as the last and main action", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={null}
          onSplit={null}
          onCall={null}
          onContinue={null}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("End raid</button>");
  });

  test("a leader copies the raid's own link from here", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={noop}
          onCopyLink={noop}
          onRun={null}
          onSplit={null}
          onCall={null}
          onContinue={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Copy raid link</button>");
  });

  test("a member gets the raid's link and none of the leader's tools", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={null}
          onCopyLink={noop}
          onRun={null}
          onSplit={null}
          onCall={null}
          onContinue={null}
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
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={noop}
          onSplit={null}
          onCall={null}
          onContinue={null}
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

  test("a leader continues a raid that is not finished from here", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={null}
          onSplit={null}
          onCall={null}
          onContinue={noop}
          onEnd={noop}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Continue another night</button>");
    expect(html.indexOf("Continue another night")).toBeLessThan(
      html.indexOf("End raid")
    );
  });

  test("a leader asks for players from here while the raid misses some", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <RaidTools
          onOpenAddon={noop}
          onCopyLink={null}
          onRun={noop}
          onSplit={null}
          onCall={noop}
          onContinue={null}
          onEnd={null}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Ask for players</button>");
  });
});
