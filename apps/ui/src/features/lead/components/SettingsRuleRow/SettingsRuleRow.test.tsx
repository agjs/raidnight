import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsRuleRowView } from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow";

describe("SettingsRuleRowView", () => {
  test("shows the rule's name, its hint, the number and the unit it is counted in", () => {
    const html = renderToStaticMarkup(
      <SettingsRuleRowView
        view={{
          label: "Regular from",
          hint: "Share of raids attended over six weeks",
          unit: "%",
          value: 50,
          onChange: () => undefined
        }}
      />
    );

    expect(html).toMatch(/<b[^>]*>Regular from<\/b>/);
    expect(html).toMatch(
      /<small[^>]*>Share of raids attended over six weeks<\/small>/
    );
    expect(html).toMatch(/<input[^>]*aria-label="Regular from"[^>]*value="50"/);
    expect(html).toMatch(/<span[^>]*>%<\/span>/);
  });
});
