import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Empty } from "@/components/ui/Empty/Empty";
import { hasContent } from "@/components/ui/Empty/Empty.utils";

test("shows the title alone when there is no text or action", () => {
  const html = renderToStaticMarkup(<Empty icon='users' title='No players' />);

  expect(html).toContain(">No players</b>");
  expect(html).not.toContain("<p ");
  expect(html).not.toContain("flex-wrap");
});

test("shows the text and the actions when given", () => {
  const html = renderToStaticMarkup(
    <Empty icon='users' title='No players' actions={<button>Add</button>}>
      Invite some.
    </Empty>
  );

  expect(html).toContain(">Invite some.</p>");
  expect(html).toContain("<button>Add</button></div>");
});

test("an empty string or false leaves the slot out", () => {
  expect(hasContent("")).toBe(false);
  expect(hasContent(false)).toBe(false);
  expect(hasContent(undefined)).toBe(false);
  expect(hasContent("text")).toBe(true);
});
