import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Lost } from "@/components/core/Lost/Lost";

test("shows the painting, the title and the line", () => {
  const html = renderToStaticMarkup(<Lost title='Gone' line='Nothing here.' />);

  expect(html).toContain('src="/lost.jpg" alt=""/>');
  expect(html).toMatch(/<h1 class="[^"]+">Gone<\/h1>/);
  expect(html).toMatch(/<p class="[^"]+">Nothing here.<\/p>/);
  expect(html).not.toContain("<a");
  expect(html.match(/<div/g)).toHaveLength(1);
});

test("shows the way back when given", () => {
  const html = renderToStaticMarkup(
    <Lost title='Gone' line='Nothing here.'>
      <a href='/'>Home</a>
    </Lost>
  );

  expect(html).toMatch(/<div class="[^"]+"><a href="\/">Home<\/a><\/div>/);
});
