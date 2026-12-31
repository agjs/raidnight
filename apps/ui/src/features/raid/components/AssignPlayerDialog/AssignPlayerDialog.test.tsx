import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AssignPlayerDialogView } from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog";
import type { IAssignPlayerDialogView } from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.types";

const noop = () => undefined;

const VIEW: IAssignPlayerDialogView = {
  placeLine: "Healer on Chillhowl",
  query: "",
  onQueryChange: noop,
  note: null,
  isTentative: false,
  onToggleTentative: noop,
  rows: [
    {
      id: "c-1",
      name: "Jorah",
      role: "healer",
      meta: "Shaman · healer",
      onSelect: noop
    },
    {
      id: "c-2",
      name: "Alder",
      role: "healer",
      meta: "Paladin · healer, not a role they listed",
      onSelect: noop
    }
  ],
  onClose: noop
};

describe("AssignPlayerDialogView", () => {
  test("names the place and says the player is told and can say no", () => {
    const html = renderToStaticMarkup(<AssignPlayerDialogView view={VIEW} />);

    expect(html).toContain("Sign up a player</h2>");
    expect(html).toContain("Healer on Chillhowl");
    expect(html).toContain("They are told on Discord and can still say no.");
  });

  test("lists each member as one press, with name, class and role, under a search box", () => {
    const html = renderToStaticMarkup(<AssignPlayerDialogView view={VIEW} />);

    expect(html).toContain('placeholder="Search by name"');
    // the close button, the tentative switch and one press per member
    expect(html.match(/<button type="button"/g)).toHaveLength(4);
    expect(html).toContain("Tentative");
    expect(html).toContain("Jorah</b>");
    expect(html).toContain("Shaman · healer</small>");
    expect(html).toContain("Paladin · healer, not a role they listed</small>");
  });

  test("says so in one line when there is nobody to show", () => {
    const html = renderToStaticMarkup(
      <AssignPlayerDialogView
        view={{ ...VIEW, rows: [], note: "No player by that name." }}
      />
    );

    expect(html).toContain("No player by that name.</p>");
  });
});
