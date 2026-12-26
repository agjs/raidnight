import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeWhen } from "@/features/lead/components/OrganizeWhen/OrganizeWhen";

function doNothing(): void {
  return undefined;
}

describe("OrganizeWhen", () => {
  test("shows the step without the date picker until it is open", () => {
    const html = renderToStaticMarkup(
      <OrganizeWhen
        view={{
          state: [{ text: "Not set", isBold: true }],
          how: "Pick a time.",
          showPicker: false,
          value: null,
          onChange: doNothing,
          onClosePicker: doNothing,
          footer: {
            note: "",
            confirmLabel: "Confirm",
            isDisabled: true,
            onConfirm: doNothing
          }
        }}
      />
    );

    expect(html).toContain("Not set");
    expect(html).toContain("Pick a time.");
    expect(html).not.toContain("Confirm");
  });
});
