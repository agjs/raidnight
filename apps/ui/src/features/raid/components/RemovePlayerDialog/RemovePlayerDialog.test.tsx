import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RemovePlayerDialogView } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog";
import type { IRemovePlayerDialogView } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.types";

const noop = () => undefined;

const VIEW: IRemovePlayerDialogView = {
  title: "Remove Quill from the raid?",
  raidLine: "The Barrow Deeps · Sunday 3 January, 20:00",
  reason: "Two warlocks is one too many",
  onReasonChange: noop,
  onConfirm: noop,
  onClose: noop
};

describe("RemovePlayerDialogView", () => {
  test("names the player and the raid, and says the player is told", () => {
    const html = renderToStaticMarkup(<RemovePlayerDialogView view={VIEW} />);

    expect(html).toContain("Remove Quill from the raid?");
    expect(html).toContain("The Barrow Deeps · Sunday 3 January, 20:00");
    expect(html).toContain("They are told on Discord. No penalty.");
  });

  test("takes an optional reason of at most 200 characters", () => {
    const html = renderToStaticMarkup(<RemovePlayerDialogView view={VIEW} />);

    expect(html).toContain("optional, they are told it");
    expect(html).toContain('maxLength="200"');
    expect(html).toContain("Two warlocks is one too many</textarea>");
  });

  test("offers to remove or to keep them, and nothing else", () => {
    const html = renderToStaticMarkup(<RemovePlayerDialogView view={VIEW} />);

    expect(html).toContain("Remove from raid</button>");
    expect(html).toContain("Keep them</button>");
  });
});
