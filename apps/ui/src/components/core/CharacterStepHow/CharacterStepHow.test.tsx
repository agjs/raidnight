import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import { CharacterStepHow } from "@/components/core/CharacterStepHow/CharacterStepHow";

const NOOP = (): void => undefined;

describe("CharacterStepHow", () => {
  test("offers Battle.net first and typing in second", () => {
    const html = renderToStaticMarkup(
      <CharacterStepHow outcomeText={null} onBattlenet={NOOP} onHand={NOOP} />
    );

    expect(html).toContain(COPY.recommended);
    expect(html).toContain(COPY.bringFromBattlenet);
    expect(html).toContain(COPY.typeItIn);
  });

  test("shows the outcome of a failed sign-in when there is one", () => {
    const html = renderToStaticMarkup(
      <CharacterStepHow
        outcomeText='Battle.net could not be reached.'
        onBattlenet={NOOP}
        onHand={NOOP}
      />
    );

    expect(html).toContain("Battle.net could not be reached.");
  });
});
