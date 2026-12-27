import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Hint } from "@/components/ui/Hint/Hint";

describe("Hint", () => {
  test("shows its label as a button and keeps the note closed until asked", () => {
    const html = renderToStaticMarkup(
      <Hint label='Devotion Aura'>Isolde runs it.</Hint>
    );

    expect(html).toContain('type="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain(">Devotion Aura</button>");
    expect(html).not.toContain("Isolde runs it.");
  });
});
