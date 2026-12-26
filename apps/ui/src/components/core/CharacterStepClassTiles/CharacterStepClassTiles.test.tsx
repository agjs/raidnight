import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import { CharacterStepClassTiles } from "@/components/core/CharacterStepClassTiles/CharacterStepClassTiles";

const NOOP = (): void => undefined;

describe("CharacterStepClassTiles", () => {
  test("shows the class heading and a pressed tile for the chosen class", () => {
    const html = renderToStaticMarkup(
      <CharacterStepClassTiles
        tiles={[
          { cls: "Warrior", isOn: true, colour: "#c69b6d", onSelect: NOOP },
          { cls: "Mage", isOn: false, colour: "#69ccf0", onSelect: NOOP }
        ]}
      />
    );

    expect(html).toContain(COPY.classHeading);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('style="--c:#c69b6d"');
  });
});
