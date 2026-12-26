import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CancelRaidDialogView } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog";
import type { ICancelRaidDialogView } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.types";
import { describeTold } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.utils";

const VIEW: ICancelRaidDialogView = {
  title: "Cancel Karazhan?",
  dateLine: "Sat 4 Jan, 20:00",
  tellLine: "2 players signed up and will be told on Discord.",
  isConfirmDisabled: false,
  onConfirm: () => undefined,
  onClose: () => undefined
};

describe("describeTold", () => {
  test("says the count is loading until it arrives", () => {
    expect(describeTold(undefined, false)).toBe("Counting who to tell…");
  });

  test("reports a failed count before anything else", () => {
    expect(describeTold(undefined, true)).toBe("Could not count who to tell.");
  });

  test("uses the singular for one player", () => {
    expect(describeTold(1, false)).toBe(
      "1 player signed up and will be told on Discord."
    );
  });

  test("says nobody is told when nobody signed up", () => {
    expect(describeTold(0, false)).toBe(
      "Nobody signed up yet, so nobody gets a new message."
    );
  });
});

describe("CancelRaidDialogView", () => {
  test("shows the title, date and tell line", () => {
    const html = renderToStaticMarkup(<CancelRaidDialogView view={VIEW} />);

    expect(html).toContain("Cancel Karazhan?");
    expect(html).toContain("Sat 4 Jan, 20:00");
    expect(html).toContain("2 players signed up");
  });

  test("disables the cancel button while the count is pending", () => {
    const html = renderToStaticMarkup(
      <CancelRaidDialogView view={{ ...VIEW, isConfirmDisabled: true }} />
    );

    expect(html).toContain("disabled");
  });
});
