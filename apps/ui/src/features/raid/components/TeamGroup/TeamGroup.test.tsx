import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TeamGroup } from "@/features/raid/components/TeamGroup/TeamGroup";

test("shows the open places, and nothing to press for a reader", () => {
  const html = renderToStaticMarkup(
    <TeamGroup
      spot='A'
      group='tank'
      label='Tanks'
      players={[]}
      open={2}
      edit={null}
      note={null}
    />
  );

  expect(html.match(/>Open</g)).toHaveLength(2);
  expect(html).not.toContain("<button");
});
