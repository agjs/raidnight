import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CoverPicker } from "@/features/you/components/CoverPicker/CoverPicker";

const NOOP = (): void => undefined;

describe("CoverPicker", () => {
  test("marks the chosen cover and shows each by its name", () => {
    const html = renderToStaticMarkup(
      <CoverPicker
        covers={[
          {
            key: "dawn",
            name: "Dawn",
            src: "/cover-dawn.jpg",
            isOn: true,
            onSelect: NOOP
          },
          {
            key: "dusk",
            name: "Dusk",
            src: "/cover-dusk.jpg",
            isOn: false,
            onSelect: NOOP
          }
        ]}
      />
    );

    expect(html).toContain('aria-label="Cover"');
    expect(html).toMatch(
      /class="[^"]*\[outline:2px_solid_var\(--color-brass\)\][^"]*" role="radio" aria-checked="true"/
    );
    expect(html).toContain('aria-checked="false"');
    expect(html).toMatch(/<span[^>]*>Dusk<\/span>/);
  });
});
