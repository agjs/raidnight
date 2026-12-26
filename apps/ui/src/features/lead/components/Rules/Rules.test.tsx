import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesPageView } from "@/features/lead/components/Rules/Rules";
import type { IRulesView } from "@/features/lead/components/Rules/Rules.types";
import {
  changedTextOf,
  emptyLineOf,
  formatChangedDate,
  sentenceOf
} from "@/features/lead/components/Rules/Rules.utils";

const NOOP = () => undefined;

const EMPTY_VIEW: IRulesView = {
  rules: null,
  isEditing: false,
  isAdmin: false,
  changedText: null,
  showEdit: false,
  canWrite: false,
  emptyLine: "Acme's admins have not written any yet.",
  isSaveDisabled: false,
  onStart: NOOP,
  onCancel: NOOP,
  onSave: NOOP,
  onDraftChange: NOOP
};

describe("RulesPageView", () => {
  test("tells a member the admins have not written the rules yet", () => {
    const html = renderToStaticMarkup(<RulesPageView view={EMPTY_VIEW} />);

    expect(html).toContain("No rules written yet");
    expect(html).toContain("Acme&#x27;s admins have not written any yet.");
    expect(html).not.toContain("Write the rules");
  });

  test("offers an admin the way to write the first rules", () => {
    const html = renderToStaticMarkup(
      <RulesPageView view={{ ...EMPTY_VIEW, isAdmin: true, canWrite: true }} />
    );

    expect(html).toContain("Write the rules");
  });

  test("shows the changed date next to the heading when there is one", () => {
    const html = renderToStaticMarkup(
      <RulesPageView
        view={{ ...EMPTY_VIEW, changedText: "Last changed 5 March 2026" }}
      />
    );

    expect(html).toMatch(/<small[^>]*>Last changed 5 March 2026<\/small>/);
  });
});

describe("Rules helpers", () => {
  test("writes the changed date in British long form", () => {
    expect(formatChangedDate("2026-03-05T12:00:00Z")).toBe("5 March 2026");
    expect(changedTextOf(null)).toBeNull();
  });

  test("capitalises an error and ends it with a full stop", () => {
    expect(sentenceOf("could not save")).toBe("Could not save.");
  });

  test("words the empty line for admins and members", () => {
    expect(emptyLineOf(true, "Acme")).toBe(
      "What Acme expects of its raiders: one place everyone can read."
    );
    expect(emptyLineOf(false, "Acme")).toBe(
      "Acme's admins have not written any yet."
    );
  });
});
