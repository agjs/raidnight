import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import {
  SKELETON_CLASS,
  SKELETON_COPY,
  SKELETON_ROWS
} from "@/components/ui/Skeleton/Skeleton.constants";

function count(html: string, part: string): number {
  return html.split(part).length - 1;
}

describe("Skeleton", () => {
  test("says Loading once to a screen reader and hides its bars from it", () => {
    const html = renderToStaticMarkup(<Skeleton />);

    expect(count(html, 'role="status"')).toBe(1);
    expect(html).toContain(`<span class="sr-only">${SKELETON_COPY.loading}`);
    expect(count(html, 'aria-hidden="true"')).toBe(1);
  });

  test("a page is a heading over a list; rows is the list alone", () => {
    const page = renderToStaticMarkup(<Skeleton variant='page' />);
    const rows = renderToStaticMarkup(<Skeleton variant='rows' />);

    expect(page).toContain(SKELETON_CLASS.title);
    expect(rows).not.toContain(SKELETON_CLASS.title);
    expect(count(page, SKELETON_CLASS.row)).toBe(SKELETON_ROWS.length);
    expect(count(rows, SKELETON_CLASS.row)).toBe(SKELETON_ROWS.length);
  });

  test("breathes slowly, and stands still for a player who asked for less motion", () => {
    const html = renderToStaticMarkup(<Skeleton />);

    expect(html).toContain("animate-[skeleton-breathe_2s");
    expect(html).toContain("motion-reduce:animate-none");
  });
});
