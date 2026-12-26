import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RestoreRaidDialogView } from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog";
import type { IRestoreRaidDialogView } from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.types";
import {
  restoreTitleOf,
  restoredToastOf
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.utils";

const VIEW: IRestoreRaidDialogView = {
  title: "Restore Karazhan?",
  isPending: false,
  onRestore: () => undefined,
  onClose: () => undefined
};

describe("RestoreRaidDialog utils", () => {
  test("the title names the raid", () => {
    expect(restoreTitleOf("Karazhan")).toBe("Restore Karazhan?");
  });

  test("the toast uses the singular for one player told", () => {
    expect(restoredToastOf("Karazhan", 1)).toBe(
      "Karazhan is back on. 1 player told."
    );
    expect(restoredToastOf("Karazhan", 4)).toBe(
      "Karazhan is back on. 4 players told."
    );
  });
});

describe("RestoreRaidDialogView", () => {
  test("shows the title, what comes back and the two choices", () => {
    const html = renderToStaticMarkup(<RestoreRaidDialogView view={VIEW} />);

    expect(html).toContain("Restore Karazhan?");
    expect(html).toContain("Restore raid");
    expect(html).toContain("Keep it cancelled");
  });
});
