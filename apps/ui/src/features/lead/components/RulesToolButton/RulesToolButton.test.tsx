import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesToolButton } from "@/features/lead/components/RulesToolButton/RulesToolButton";

function doNothing(): void {
  return undefined;
}

describe("RulesToolButton", () => {
  test("marks an active tool as on and pressed", () => {
    const html = renderToStaticMarkup(
      <RulesToolButton icon='bold' label='Bold' active onRun={doNothing} />
    );

    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("bg-ivory");
  });

  test("disables a tool that cannot run", () => {
    const html = renderToStaticMarkup(
      <RulesToolButton
        icon='undo'
        label='Undo'
        active={false}
        disabled
        onRun={doNothing}
      />
    );

    expect(html).toContain("disabled");
  });
});
