import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RemovedNotice from "@/features/raid/components/RemovedNotice/RemovedNotice";

const render = (reason: string | null) =>
  renderToStaticMarkup(
    <RemovedNotice removal={{ by: "Vexa", reason }} />
  ).replaceAll("<!-- -->", "");

describe("RemovedNotice", () => {
  test("says who removed the player and the reason they gave", () => {
    const html = render("Too many healers tonight");

    expect(html).toContain("Vexa removed you from this raid.");
    expect(html).toContain("Reason: Too many healers tonight");
  });

  test("without a reason it says how to come back", () => {
    const html = render(null);

    expect(html).toContain("Vexa removed you from this raid.");
    expect(html).toContain("Only a leader can add you back.");
    expect(html).not.toContain("Reason:");
  });
});
