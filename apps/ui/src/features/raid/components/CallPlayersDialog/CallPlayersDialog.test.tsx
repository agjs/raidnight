import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CallPlayersDialogView } from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog";
import type { ICallPlayersDialogView } from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.types";

const noop = () => undefined;

const VIEW: ICallPlayersDialogView = {
  missing: "The Barrow Deeps is missing 2 healers.",
  who: "3 players can fill these places and have not answered yet.",
  isHowShown: true,
  submitLabel: "Ask 3 players",
  isSubmitDisabled: false,
  onSubmit: noop,
  onClose: noop
};

describe("CallPlayersDialogView", () => {
  test("says what is missing, who hears of it, and how", () => {
    const html = renderToStaticMarkup(<CallPlayersDialogView view={VIEW} />);

    expect(html).toContain("is missing 2 healers.");
    expect(html).toContain("3 players can fill");
    expect(html).toContain("They get a Discord message");
    expect(html).toContain("Ask 3 players</button>");
  });

  test("with nobody to ask there is no message to describe and nothing to press", () => {
    const html = renderToStaticMarkup(
      <CallPlayersDialogView
        view={{ ...VIEW, isHowShown: false, isSubmitDisabled: true }}
      />
    );

    expect(html).not.toContain("Discord message");
    expect(html).toContain("disabled");
  });
});
