import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Frame } from "@/components/ui/Frame/Frame";
import { FRAME_CLASS } from "@/components/ui/Frame/Frame.constants";
import type { IFrameProps } from "@/components/ui/Frame/Frame.types";
import {
  frameShown,
  frameStyle,
  pickClassName,
  plainClassName
} from "@/components/ui/Frame/Frame.utils";

test("a plain frame shows the class colour and the name", () => {
  const props: IFrameProps = { name: "Ana", cls: "Mage", role: "ranged" };
  const html = renderToStaticMarkup(<Frame {...props} />);

  expect(html).toMatch(/<div class="uf [^"]*" style="--c:/);
  expect(html).toContain(">Ana</span>");
  expect(html).toContain('title="Ranged"');
});

test("sitting out has no colour and shows the class", () => {
  expect(frameStyle("Mage", true)).toBeUndefined();
  expect(frameShown(undefined, "Mage", true, false)).toBe("Mage");
});

test("a note wins over the class and 'you'", () => {
  expect(frameShown("Late", "Mage", false, true)).toBe("Late");
  expect(frameShown(undefined, "Mage", false, true)).toBe("you");
  expect(frameShown(undefined, "Mage", false, false)).toBe("");
});

test("class names of a plain frame and of a picked frame", () => {
  expect(plainClassName(false, false).split(" ")[0]).toBe("uf");
  expect(plainClassName(true, false)).toContain(FRAME_CLASS.you);
  expect(plainClassName(false, true)).toContain(FRAME_CLASS.out);
  expect(pickClassName(true, false, true, false)).toContain(FRAME_CLASS.over);
  expect(pickClassName(false, false, false, true)).toContain(
    FRAME_CLASS.lifted
  );
});

test("a picked frame is a button and shows the pinned mark", () => {
  const props: IFrameProps = {
    name: "Ana",
    cls: "Mage",
    role: "ranged",
    pinned: true,
    onPick: () => undefined
  };
  const html = renderToStaticMarkup(<Frame {...props} />);

  expect(html.startsWith('<button type="button" class="uf ')).toBe(true);
  expect(html).toContain('aria-label="Pinned by a leader"');
});
