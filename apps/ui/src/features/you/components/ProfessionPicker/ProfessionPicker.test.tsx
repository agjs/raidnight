import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ProfessionPicker } from "@/features/you/components/ProfessionPicker/ProfessionPicker";

const NOOP = (): void => undefined;

describe("ProfessionPicker", () => {
  test("shows the professions read from the game with their skill", () => {
    const html = renderToStaticMarkup(
      <ProfessionPicker
        professions={{
          fromGame: true,
          owned: [{ name: "Mining", makes: "Ore", skill: 300 }]
        }}
      />
    );

    expect(html).toMatch(/<b[^>]*>Mining<\/b>/);
    expect(html).toMatch(/<span[^>]*>300<\/span>/);
  });

  test("offers the choices as checkboxes, disabled when the limit is reached", () => {
    const html = renderToStaticMarkup(
      <ProfessionPicker
        professions={{
          fromGame: false,
          choices: [
            {
              name: "Mining",
              makes: "Ore",
              isOn: true,
              isDisabled: false,
              onToggle: NOOP
            },
            {
              name: "Tailoring",
              makes: "Cloth",
              isOn: false,
              isDisabled: true,
              onToggle: NOOP
            }
          ]
        }}
      />
    );

    expect(html).toMatch(/<button[^>]*role="checkbox"[^>]*aria-checked="true"/);
    expect(html).toMatch(
      /<button[^>]*class="[^"]*\bbg-card\b[^"]*"[^>]*aria-checked="true"/
    );
    expect(html).toContain("disabled");
    expect(html).toMatch(/<b[^>]*>Tailoring<\/b>/);
  });
});
