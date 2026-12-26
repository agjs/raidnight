import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Toast as ToastProvider } from "@/components/ui/Toast/Toast";
import {
  NOTE_MS,
  NOTE_WITH_ACTION_MS
} from "@/components/ui/Toast/Toast.constants";

describe("ToastProvider", () => {
  test("renders its children and a hidden message box when nothing is shown", () => {
    const html = renderToStaticMarkup(
      <ToastProvider>
        <p>Page</p>
      </ToastProvider>
    );

    expect(html).toContain("<p>Page</p>");
    expect(html).toContain('role="status" aria-live="polite" hidden=""');
  });
});

describe("toast timing", () => {
  test("an action keeps the message longer", () => {
    expect(NOTE_WITH_ACTION_MS).toBeGreaterThan(NOTE_MS);
  });
});
