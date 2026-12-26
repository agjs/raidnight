import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TimesStepView } from "@/features/setup/components/TimesStep/TimesStep";
import { COPY } from "@/features/setup/components/TimesStep/TimesStep.constants";

describe("TimesStepView", () => {
  test("opens with the instruction, then the usual-times editor", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <TimesStepView view={{ usual: [] }} />
      </QueryClientProvider>
    );

    expect(html).toContain(COPY.lead);
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-label="Monday: not free"');
  });
});
