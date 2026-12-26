import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ItemKindIcon } from "@/components/core/GameIcon/ItemKindIcon";

const countPaths = (markup: string): number => markup.split("<path").length - 1;

test("draws one path for each line of the kind's picture", () => {
  expect(
    countPaths(renderToStaticMarkup(<ItemKindIcon kind='weapon' size={16} />))
  ).toBe(4);
  expect(
    countPaths(renderToStaticMarkup(<ItemKindIcon kind='unknown' size={16} />))
  ).toBe(3);
});
