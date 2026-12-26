import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsLineUps } from "@/features/lead/components/SettingsLineUps/SettingsLineUps";

const NOOP = () => undefined;

describe("SettingsLineUps", () => {
  test("names each column and labels every number box by raid size", () => {
    const html = renderToStaticMarkup(
      <SettingsLineUps
        rows={[
          {
            label: "10",
            tanks: 2,
            healers: 3,
            damage: 5,
            onTanks: NOOP,
            onHealers: NOOP,
            onDamage: NOOP
          }
        ]}
      />
    );

    expect(html).toContain("Line-up per raid size");
    expect(html).toContain("Tanks");
    expect(html).toContain("Healers");
    expect(html).toContain("Damage");
    expect(html).toContain('aria-label="10: tanks"');
    expect(html).toContain('aria-label="10: damage"');
  });
});
