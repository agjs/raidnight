import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Frame, OpenFrame } from "@/components/ui/Frame/Frame";
import { FRAME_CLASS } from "@/components/ui/Frame/Frame.constants";
import type { IFrameProps } from "@/components/ui/Frame/Frame.types";
import {
  frameShown,
  frameStyle,
  pickClassName,
  plainClassName
} from "@/components/ui/Frame/Frame.utils";

const PLAIN = { out: false, you: false, tentative: false };

test("a plain frame shows the class colour and the name", () => {
  const props: IFrameProps = { name: "Ana", cls: "Mage", role: "ranged" };
  const html = renderToStaticMarkup(<Frame {...props} />);

  expect(html).toMatch(/<div class="uf [^"]*" style="--c:/);
  expect(html).toContain(">Ana</span>");
  expect(html).toContain('title="Ranged"');
});

test("sitting out has no colour and shows the class", () => {
  expect(frameStyle("Mage", true)).toBeUndefined();
  expect(frameShown(undefined, "Mage", { ...PLAIN, out: true })).toBe("Mage");
});

test("a note wins over the class and 'you'", () => {
  expect(frameShown("Late", "Mage", { ...PLAIN, you: true })).toBe("Late");
  expect(frameShown(undefined, "Mage", { ...PLAIN, you: true })).toBe("you");
  expect(frameShown(undefined, "Mage", PLAIN)).toBe("");
});

test("class names of a plain frame and of a picked frame", () => {
  expect(plainClassName(PLAIN).split(" ")[0]).toBe("uf");
  expect(plainClassName({ ...PLAIN, you: true })).toContain(FRAME_CLASS.you);
  expect(plainClassName({ ...PLAIN, out: true })).toContain(FRAME_CLASS.out);
  expect(pickClassName({ ...PLAIN, you: true }, true, false)).toContain(
    FRAME_CLASS.over
  );
  expect(pickClassName(PLAIN, false, true)).toContain(FRAME_CLASS.lifted);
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

const noop = () => undefined;

test("an open place is a plain outline, and a button once it can be filled", () => {
  const plain = renderToStaticMarkup(<OpenFrame role='healer' label='Open' />);
  const pick = renderToStaticMarkup(
    <OpenFrame
      role='healer'
      label='Open'
      pickLabel='Sign up a player as healer'
      onPick={noop}
    />
  );

  expect(plain.startsWith("<div ")).toBe(true);
  expect(plain).toContain(">Open</span>");
  expect(pick.startsWith('<button type="button" ')).toBe(true);
  expect(pick).toContain('aria-label="Sign up a player as healer"');
});
