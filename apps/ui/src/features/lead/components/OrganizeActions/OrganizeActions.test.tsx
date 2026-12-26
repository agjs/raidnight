import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeActions } from "@/features/lead/components/OrganizeActions/OrganizeActions";

function doNothing(): void {
  return undefined;
}

describe("OrganizeActions", () => {
  test("renders each action as a button with its label", () => {
    const html = renderToStaticMarkup(
      <OrganizeActions
        actions={[
          {
            key: "start",
            variant: "primary",
            size: "small",
            icon: "tick",
            label: "Start",
            isDisabled: true,
            onClick: doNothing
          }
        ]}
      />
    );

    expect(html).toContain("Start");
    expect(html).toContain("disabled");
  });
});
