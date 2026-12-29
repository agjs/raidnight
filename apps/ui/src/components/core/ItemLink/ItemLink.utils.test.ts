import { expect, test } from "bun:test";

import { itemLinkOf } from "@/components/core/ItemLink/ItemLink.utils";

const LINK = "https://items.example/item=1";

test("only an https address from the data is ever linked", () => {
  expect(itemLinkOf({})).toBeNull();
  expect(itemLinkOf({ link: "javascript:alert(1)" })).toBeNull();
  expect(itemLinkOf({ link: "http://items.example/item=2" })).toBeNull();
  expect(itemLinkOf({ link: LINK })).toBe(LINK);
});
