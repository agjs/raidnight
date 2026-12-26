import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidStepper from "@/features/raid/components/RaidStepper/RaidStepper";

const noop = () => undefined;

describe("RaidStepper", () => {
  test("labels both arrows", () => {
    const html = renderToStaticMarkup(
      <RaidStepper onPrevious={noop} onNext={noop} />
    );

    expect(html).toContain('aria-label="Previous raid">‹</button>');
    expect(html).toContain('aria-label="Next raid">›</button>');
  });
});
