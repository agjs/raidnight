import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { WhyDialogView } from "@/features/you/components/WhyDialog/WhyDialog";
import { COPY } from "@/features/you/components/WhyDialog/WhyDialog.constants";
import type { IWhyDialogView } from "@/features/you/components/WhyDialog/WhyDialog.types";

const BASE: IWhyDialogView = {
  title: "Why you are out",
  paragraphs: ["The raid was full."],
  statusText: null,
  numbers: [{ label: "Attendance", value: "3 of 4" }],
  hasNumbers: true,
  onClose: () => undefined
};

describe("WhyDialogView", () => {
  test("shows the explanation and its numbers", () => {
    const html = renderToStaticMarkup(<WhyDialogView view={BASE} />);

    expect(html).toContain("The raid was full.");
    expect(html).toContain("3 of 4");
    expect(html).not.toContain(COPY.working);
  });

  test("says it is still working it out, or that it failed", () => {
    expect(
      renderToStaticMarkup(
        <WhyDialogView view={{ ...BASE, statusText: COPY.working }} />
      )
    ).toContain(COPY.working);
    expect(
      renderToStaticMarkup(
        <WhyDialogView view={{ ...BASE, statusText: COPY.failed }} />
      )
    ).toContain(COPY.failed);
  });
});
