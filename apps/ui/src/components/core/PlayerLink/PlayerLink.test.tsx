import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PlayerLink } from "@/components/core/PlayerLink/PlayerLink";
import {
  findPlayer,
  hasText
} from "@/components/core/PlayerLink/PlayerLink.utils";

describe("hasText", () => {
  test("is false for missing and empty values", () => {
    expect(hasText(undefined)).toBe(false);
    expect(hasText(null)).toBe(false);
    expect(hasText("")).toBe(false);
    expect(hasText("abc")).toBe(true);
  });
});

describe("findPlayer", () => {
  test("finds no one when the list is empty", () => {
    expect(findPlayer([], "Mendra", null)).toBeUndefined();
  });
});

describe("PlayerLink", () => {
  test("renders a plain name when the player is not in the community", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <PlayerLink name='Vexa' />
      </QueryClientProvider>
    );

    expect(html).toBe("<b>Vexa</b>");
  });
});
