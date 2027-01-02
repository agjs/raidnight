import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ContinueRaidDialogView } from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog";
import type { IContinueRaidDialogView } from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.types";

const noop = () => undefined;

const VIEW: IContinueRaidDialogView = {
  title: "Continue The Barrow Deeps",
  reset: "The raid resets Wed 6 Jan, 05:00 server time.",
  bosses: [
    { position: 1, name: "Chillhowl", isDown: true, onToggle: noop },
    { position: 2, name: "Elder Tangleclaw", isDown: false, onToggle: noop }
  ],
  time: null,
  problem: null,
  isEndNoteShown: true,
  submitLabel: "Continue on Sun 3 Jan, 20:00",
  isSubmitDisabled: false,
  onSubmit: noop,
  onClose: noop
};

describe("ContinueRaidDialogView", () => {
  test("shows which bosses are down, who is asked first, and that tonight's raid ends", () => {
    const html = renderToStaticMarkup(<ContinueRaidDialogView view={VIEW} />);

    expect(html).toMatch(/aria-pressed="true"[^>]*>Chillhowl/);
    expect(html).toMatch(/aria-pressed="false"[^>]*>Elder Tangleclaw/);
    expect(html).toContain("asked first");
    expect(html).toContain("raid ends when you do this");
    expect(html).toContain("Continue on Sun 3 Jan, 20:00</button>");
  });

  test("a raid that is over already has nothing to end, and a problem is said", () => {
    const html = renderToStaticMarkup(
      <ContinueRaidDialogView
        view={{
          ...VIEW,
          isEndNoteShown: false,
          isSubmitDisabled: true,
          problem: "Every boss is down."
        }}
      />
    );

    expect(html).not.toContain("raid ends when you do this");
    expect(html).toContain("Every boss is down.");
    expect(html).toContain("disabled");
  });
});
