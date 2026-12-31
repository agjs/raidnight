import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SetupNav } from "@/features/setup/components/SetupNav/SetupNav";

const NOOP = (): void => undefined;

describe("SetupNav", () => {
  test("shows Back and Continue on a middle step", () => {
    const html = renderToStaticMarkup(
      <SetupNav
        view={{ onBack: NOOP, forward: { kind: "continue", onClick: NOOP } }}
      />
    );

    expect(html).toContain("Back");
    expect(html).toContain("Continue");
    expect(html).not.toContain("Open my calendar");
  });

  test("keeps a placeholder where Back would be on the first step", () => {
    const html = renderToStaticMarkup(
      <SetupNav
        view={{ onBack: null, forward: { kind: "continue", onClick: NOOP } }}
      />
    );

    expect(html).toContain("<span></span>");
    expect(html).not.toContain(">Back<");
  });

  test("the last step offers the calendar", () => {
    const html = renderToStaticMarkup(
      <SetupNav
        view={{
          onBack: NOOP,
          forward: { kind: "finish", toRaid: false, onClick: NOOP }
        }}
      />
    );

    expect(html).toContain("Open my calendar");
  });

  test("the last step offers the raid when a raid link brought the player here", () => {
    const html = renderToStaticMarkup(
      <SetupNav
        view={{
          onBack: NOOP,
          forward: { kind: "finish", toRaid: true, onClick: NOOP }
        }}
      />
    );

    expect(html).toContain("Open the raid");
    expect(html).not.toContain("Open my calendar");
  });

  test("the times step with no times set offers to set them later, not Continue", () => {
    const html = renderToStaticMarkup(
      <SetupNav
        view={{ onBack: NOOP, forward: { kind: "later", onClick: NOOP } }}
      />
    );

    expect(html).toContain("Set them later");
    expect(html).not.toContain("Continue");
    expect(html).not.toContain("Open my calendar");
  });
});
