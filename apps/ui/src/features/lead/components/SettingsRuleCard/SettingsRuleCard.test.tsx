import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsRuleCard } from "@/features/lead/components/SettingsRuleCard/SettingsRuleCard";

describe("SettingsRuleCard", () => {
  test("shows its title and one row per rule", () => {
    const html = renderToStaticMarkup(
      <SettingsRuleCard
        title='Offers'
        rows={[
          {
            label: "Spot offer",
            hint: "Accept before it moves on",
            unit: "hours",
            value: 12,
            onChange: () => undefined
          },
          {
            label: "Replacement offer",
            hint: "Same, close to the raid",
            unit: "minutes",
            value: 30,
            onChange: () => undefined
          }
        ]}
      />
    );

    expect(html).toContain("Offers");
    expect(html).toContain("Spot offer");
    expect(html).toContain("Replacement offer");
  });
});
