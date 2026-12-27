import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Spinner } from "@/components/ui/Spinner/Spinner";
import {
  SPINNER_KINDS,
  spinnerVariants
} from "@/components/ui/Spinner/Spinner.constants";
import { SpinnerLookContext } from "@/components/ui/Spinner/Spinner.context";

describe("Spinner", () => {
  test("is the turning ring when nothing says otherwise, and is hidden from a screen reader", () => {
    const html = renderToStaticMarkup(<Spinner />);

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("spinner-turn_.7s");
    expect(html).toContain("M21 12a9 9 0 0 0-9-9");
    expect(html).not.toContain("spinner-strong");
  });

  test("every kind is one colour, hidden from a screen reader, and has a look for less motion", () => {
    for (const kind of SPINNER_KINDS) {
      const html = renderToStaticMarkup(<Spinner kind={kind} />);

      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain('stroke="currentColor"');
      expect(html).toContain("motion-reduce:animate-[spinner-fade");
      expect(html).not.toMatch(/(fill|stroke)="#(?!fff"|000")/);
    }
  });

  test("only the ring turns as a whole", () => {
    for (const kind of SPINNER_KINDS) {
      const turns = spinnerVariants({ kind }).includes(
        "animate-[spinner-turn_"
      );

      expect(turns).toBe(kind === "ring");
    }
  });

  test("takes the look of the part of the page round it, and what it is given wins", () => {
    const html = renderToStaticMarkup(
      <SpinnerLookContext value={{ kind: "pips", strength: "brass" }}>
        <Spinner />
        <Spinner kind='cast' strength='dim' />
      </SpinnerLookContext>
    );
    const [first = "", second = ""] = html.split("</svg>");

    expect(first).toContain("spinner-pip-1");
    expect(first).toContain("spinner-strong");
    expect(first).toContain("text-brass");
    expect(second).toContain("spinner-cast");
    expect(second).not.toContain("spinner-strong");
  });

  test("two moons on a page do not share a mask", () => {
    const html = renderToStaticMarkup(
      <>
        <Spinner kind='moon' />
        <Spinner kind='moon' />
      </>
    );
    const ids = [...html.matchAll(/<mask id="([^"]+)"/g)].map(
      (match) => match[1]
    );

    expect(new Set(ids).size).toBe(2);
  });
});
