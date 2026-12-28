import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeNight } from "@/features/lead/components/OrganizeNight/OrganizeNight";

function doNothing(): void {
  return undefined;
}

describe("OrganizeNight", () => {
  test("shows the step's actions with no cancellation open", () => {
    const html = renderToStaticMarkup(
      <OrganizeNight
        view={{
          state: [{ text: "Not started", isBold: false }],
          actions: [
            {
              key: "night-start",
              variant: "steel",
              size: "small",
              icon: "tick",
              label: "Start the night",
              isDisabled: false,
              onClick: doNothing
            }
          ],
          cancelRaid: null,
          endRaid: null,
          onCloseEnd: doNothing,
          onCloseCancel: doNothing,
          onCancelled: doNothing
        }}
      />
    );

    expect(html).toContain("Start the night");
    expect(html).toContain("Not started");
  });
});
