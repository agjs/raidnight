import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Popover } from "@/components/ui/Popover/Popover";

describe("Popover", () => {
  test("holds its children in a fixed box and passes its attributes on", () => {
    const html = renderToStaticMarkup(
      <Popover aria-label='Moves'>Sit out</Popover>
    );

    expect(html).toContain("position:fixed");
    expect(html).toContain('aria-label="Moves"');
    expect(html).toContain(">Sit out</div>");
  });

  test("is a bottom sheet on a phone only when asked", () => {
    expect(renderToStaticMarkup(<Popover>x</Popover>)).not.toContain(
      "bottom-2"
    );
    expect(renderToStaticMarkup(<Popover sheet>x</Popover>)).toContain(
      "bottom-2"
    );
  });
});
