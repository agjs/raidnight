import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CancelledRaidsView } from "@/features/lead/components/CancelledRaids/CancelledRaids";
import type { ICancelledRaidsView } from "@/features/lead/components/CancelledRaids/CancelledRaids.types";

const VIEW: ICancelledRaidsView = {
  rows: [
    {
      id: "c1",
      name: "Karazhan",
      startsLabel: "Saturday 4 January, 20:00",
      onRestore: () => undefined
    }
  ],
  restoring: null,
  onCloseRestore: () => undefined
};

describe("CancelledRaidsView", () => {
  test("renders nothing when there is no view", () => {
    expect(renderToStaticMarkup(<CancelledRaidsView view={null} />)).toBe("");
  });

  test("shows the heading, each raid and its restore button", () => {
    const html = renderToStaticMarkup(<CancelledRaidsView view={VIEW} />);

    expect(html).toContain("Cancelled");
    expect(html).toContain("Karazhan");
    expect(html).toContain("Saturday 4 January, 20:00");
    expect(html).toContain("Restore");
  });
});
