import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsNumberInputView } from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput";
import { parseNumberInput } from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.utils";

describe("parseNumberInput", () => {
  test("reads the typed digits as a number", () => {
    expect(parseNumberInput("12")).toBe(12);
  });

  test("reads an empty box as zero", () => {
    expect(parseNumberInput("")).toBe(0);
  });
});

describe("SettingsNumberInputView", () => {
  test("labels the box for screen readers and shows the value", () => {
    const html = renderToStaticMarkup(
      <SettingsNumberInputView
        view={{ label: "10: tanks", value: 2, onChange: () => undefined }}
      />
    );

    expect(html).toContain('aria-label="10: tanks"');
    expect(html).toContain('value="2"');
    expect(html).toContain('type="number"');
  });
});
