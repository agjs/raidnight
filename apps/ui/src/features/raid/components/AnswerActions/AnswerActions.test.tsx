import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import AnswerActions from "@/features/raid/components/AnswerActions/AnswerActions";
import type { RaidStanding } from "@/features/raid/components/AnswerActions/AnswerActions.types";

const noop = () => undefined;

function render(
  standing: RaidStanding,
  tentative = false,
  settled = false,
  sureYesBlocked = false
) {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <AnswerActions
        raidId='r-1'
        standing={standing}
        tentative={tentative}
        settled={settled}
        sureYesBlocked={sureYesBlocked}
        isPending={false}
        onCantMakeIt={noop}
        onAnswerIn={noop}
        onAnswerOut={noop}
      />
    </QueryClientProvider>
  );
}

describe("AnswerActions", () => {
  test("offers a signed-up player the way out and the tentative yes", () => {
    expect(render("in")).toContain("make it");
    expect(render("in")).toContain("Tentative");
    expect(render("in")).not.toContain("I can make it");
  });

  test("offers a tentative player the sure yes in place of the tentative one", () => {
    expect(render("in", true)).toContain("I can make it");
    expect(render("in", true)).not.toContain("Tentative");
  });

  test("a sure yes on a settled line-up cannot be made tentative", () => {
    expect(render("in", false, true)).not.toContain("Tentative");
    expect(render("out", false, true)).toContain("Tentative");
  });

  test("a character that cannot enter the raid is offered the tentative yes, never the sure one", () => {
    const asked = render("ask", false, false, true);

    expect(asked).toContain("Tentative");
    expect(asked).not.toContain("I can make it");
    expect(render("in", true, false, true)).not.toContain("I can make it");
    expect(render("out", false, false, true)).not.toContain("Put me back in");
  });

  test("offers all three answers while asking", () => {
    expect(render("ask").match(/<button/g)).toHaveLength(3);
    expect(render("ask")).toContain("I can make it");
  });

  test("offers the way back after a no", () => {
    expect(render("out")).toContain("Put me back in");
    expect(render("out")).toContain("Tentative");
  });
});
