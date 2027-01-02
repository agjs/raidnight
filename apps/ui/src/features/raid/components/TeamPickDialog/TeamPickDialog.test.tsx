import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TeamPickDialogView } from "@/features/raid/components/TeamPickDialog/TeamPickDialog";

const noop = () => undefined;

test("lists the players by where they are now", () => {
  const html = renderToStaticMarkup(
    <TeamPickDialogView
      view={{
        title: "Healer for Team A",
        query: "",
        onQueryChange: noop,
        note: null,
        sections: [
          {
            title: "In Team B",
            rows: [
              {
                id: "1",
                name: "Ann",
                role: "healer",
                meta: "Druid",
                onSelect: noop
              }
            ]
          }
        ]
      }}
      onClose={noop}
    />
  );

  expect(html).toContain("Healer for Team A");
  expect(html).toContain("In Team B");
  expect(html).toContain("Ann");
});
