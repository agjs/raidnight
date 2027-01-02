import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SplitRaidDialogView } from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog";
import type { ISplitRaidDialogView } from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.types";

const noop = () => undefined;
const chip = (label: string, isOn: boolean) => ({
  key: label,
  label,
  isOn,
  onSelect: noop
});

const VIEW: ISplitRaidDialogView = {
  count: "15 signed up for 10 places.",
  modes: [chip("Fill Team A first", true), chip("By hand", false)],
  modeHint: "Team A gets a full raid.",
  times: [chip("Same time", true)],
  timeHint: "Everyone keeps the answer they gave.",
  time: null,
  leaders: [chip("Vexa", true)],
  ask: { isOn: false, onToggle: noop },
  submitLabel: "Make two teams",
  isSubmitDisabled: false,
  onSubmit: noop,
  onClose: noop
};

test("says how the players are shared and offers to ask for the missing ones", () => {
  const html = renderToStaticMarkup(<SplitRaidDialogView view={VIEW} />);

  expect(html).toContain("15 signed up for 10 places.");
  expect(html).toMatch(/aria-pressed="true"[^>]*>Fill Team A first/);
  expect(html).toContain("Ask for the missing players");
});

test("teams that start empty have nobody to ask for yet", () => {
  expect(
    renderToStaticMarkup(<SplitRaidDialogView view={{ ...VIEW, ask: null }} />)
  ).not.toContain("Ask for the missing players");
});
