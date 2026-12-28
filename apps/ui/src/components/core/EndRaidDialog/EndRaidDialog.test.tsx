import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { EndRaidDialogView } from "@/components/core/EndRaidDialog/EndRaidDialog";
import type { IEndRaidDialogView } from "@/components/core/EndRaidDialog/EndRaidDialog.types";

const VIEW: IEndRaidDialogView = {
  title: "End The Barrow Deeps?",
  isConfirmDisabled: false,
  onConfirm: () => undefined,
  onClose: () => undefined
};

describe("EndRaidDialogView", () => {
  test("says what ending does and offers both ways out", () => {
    const html = renderToStaticMarkup(<EndRaidDialogView view={VIEW} />);

    expect(html).toContain("End The Barrow Deeps?");
    expect(html).toContain("asked on Discord if they came");
    expect(html).toContain("It cannot be reopened.");
    expect(html).toContain("End the raid</button>");
    expect(html).toContain("Not yet</button>");
  });

  test("takes no second press while the raid is being ended", () => {
    const html = renderToStaticMarkup(
      <EndRaidDialogView view={{ ...VIEW, isConfirmDisabled: true }} />
    );

    expect(html).toContain("disabled");
  });
});
