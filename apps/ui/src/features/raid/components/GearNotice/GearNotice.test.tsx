import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { GearNoticeView } from "@/features/raid/components/GearNotice/GearNotice";
import type { IGearNoticeView } from "@/features/raid/components/GearNotice/GearNotice.types";

const noop = () => undefined;

const view = (over: Partial<IGearNoticeView> = {}): IGearNoticeView => ({
  headline: "Mirel has gear score 762 · this raid needs 780",
  detail: "You are not signed up. A leader can let you in anyway.",
  canAsk: true,
  isPending: false,
  onAsk: noop,
  ...over
});

const render = (over: Partial<IGearNoticeView> = {}) =>
  renderToStaticMarkup(<GearNoticeView view={view(over)} />);

describe("GearNoticeView", () => {
  test("shows the two numbers and the way to ask, and no sign-up button", () => {
    const html = render();

    expect(html).toContain("Mirel has gear score 762 · this raid needs 780");
    expect(html).toContain("Ask to join</button>");
    expect(html).not.toContain("Sign up");
  });

  test("once asked there is nothing left to press", () => {
    const html = render({
      canAsk: false,
      detail: "You asked to join. A leader can let you in."
    });

    expect(html).toContain("You asked to join. A leader can let you in.");
    expect(html).not.toContain("<button");
  });
});
