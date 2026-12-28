import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidStepper from "@/features/raid/components/RaidStepper/RaidStepper";

const noop = () => undefined;

describe("RaidStepper", () => {
  test("labels both arrows", () => {
    const html = renderToStaticMarkup(
      <RaidStepper hasPrevious hasNext onPrevious={noop} onNext={noop} />
    );

    expect(html).toContain('aria-label="Previous raid">‹</button>');
    expect(html).toContain('aria-label="Next raid">›</button>');
    expect(html).not.toContain("disabled");
  });

  test("an arrow with no raid to go to cannot be pressed", () => {
    const html = renderToStaticMarkup(
      <RaidStepper
        hasPrevious={false}
        hasNext
        onPrevious={noop}
        onNext={noop}
      />
    );

    expect(html).toContain('disabled="" aria-label="Previous raid"');
    expect(html).not.toContain('disabled="" aria-label="Next raid"');
  });
});
