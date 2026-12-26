import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import AnswerActions from "@/features/raid/components/AnswerActions/AnswerActions";
import type { RaidStanding } from "@/features/raid/components/AnswerActions/AnswerActions.types";

const noop = () => undefined;

function render(standing: RaidStanding) {
  return renderToStaticMarkup(
    <AnswerActions
      standing={standing}
      isPending={false}
      onCantMakeIt={noop}
      onAnswerIn={noop}
      onAnswerOut={noop}
    />
  );
}

describe("AnswerActions", () => {
  test("offers only withdrawal to a signed-up player", () => {
    expect(render("in")).toContain("make it");
    expect(render("in")).not.toContain("I can make it");
  });

  test("offers both answers while asking", () => {
    expect(render("ask").match(/<button/g)).toHaveLength(2);
    expect(render("ask")).toContain("I can make it");
  });

  test("offers the way back after a no", () => {
    expect(render("out")).toContain("Put me back in");
  });
});
