import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PlaysFirst from "@/features/lead/components/PlaysFirst/PlaysFirst";

const ignoreClose = () => undefined;

describe("PlaysFirst", () => {
  test("marks the preset in force and names an unexplained one", () => {
    const client = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity } }
    });

    client.setQueryData(["priorities", "r1"], {
      presetId: "a",
      presets: [
        { id: "a", name: "Attendance", about: "Who shows up." },
        { id: "b", name: "Mine", about: "" }
      ]
    });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <PlaysFirst raidId='r1' onClose={ignoreClose} />
      </QueryClientProvider>
    );

    expect(html).toMatch(/<button[^>]*aria-checked="true"[^>]*>/);
    expect(html).toMatch(/<button[^>]*aria-checked="false"[^>]*>/);
    expect(html).toMatch(/<span class="[^"]*border-brass bg-brass[^"]*"/);
    expect(html).toMatch(/<small[^>]*>Your own preset\.<\/small>/);
  });
});
