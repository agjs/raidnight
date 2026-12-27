import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Spinner } from "@/components/ui/Spinner/Spinner";
import {
  SPINNER_WAITING,
  spinnerVariants
} from "@/components/ui/Spinner/Spinner.constants";

describe("Spinner", () => {
  test("is two rings that turn against each other, hidden from a screen reader", () => {
    const html = renderToStaticMarkup(<Spinner />);

    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/<circle/g)).toHaveLength(2);
    expect(html).toContain("animate-[spinner-turn_1.6s");
    expect(html).toContain("animate-[spinner-turn-back_1.1s");
  });

  test("alone it takes the colour of the text round it", () => {
    const html = renderToStaticMarkup(<Spinner />);

    expect(html).toContain('stroke="currentColor"');
    expect(html).not.toContain("text-brass");
  });

  test("a player who asked for less motion gets still rings and a slow fade", () => {
    const html = renderToStaticMarkup(<Spinner />);

    expect(html).toContain("motion-reduce:animate-[spinner-fade");
    expect(html.match(/motion-reduce:animate-none/g)).toHaveLength(2);
  });

  test("is as large as it is told, 16 px when it is not", () => {
    expect(spinnerVariants({})).toContain("size-4");
    expect(spinnerVariants({ size: 26 })).toContain("size-[26px]");
  });
});

describe("the waiting look", () => {
  test("fades what the control holds, not the control, and keeps the spinner brass", () => {
    expect(SPINNER_WAITING).toContain("pointer-events-none");
    expect(SPINNER_WAITING).toContain("disabled:opacity-100");
    expect(SPINNER_WAITING).toContain("[&>*:not(.spinner)]:opacity-40");
    expect(SPINNER_WAITING).toContain("[&>.spinner]:text-brass");
  });
});
