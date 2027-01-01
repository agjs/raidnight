import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RichTextToolButton } from "@/components/core/RichTextToolButton/RichTextToolButton";

function doNothing(): void {
  return undefined;
}

describe("RichTextToolButton", () => {
  test("marks an active tool as on and pressed", () => {
    const html = renderToStaticMarkup(
      <RichTextToolButton icon='bold' label='Bold' active onRun={doNothing} />
    );

    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("bg-ivory");
  });

  test("disables a tool that cannot run", () => {
    const html = renderToStaticMarkup(
      <RichTextToolButton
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
