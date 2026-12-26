import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterDetailsView } from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepDetails } from "@/components/core/CharacterStepDetails/CharacterStepDetails";

const NOOP = (): void => undefined;

const DETAILS: ICharacterDetailsView = {
  mainTiles: [
    {
      id: "Warrior/fury",
      name: "Fury",
      role: "melee",
      roleName: "Melee",
      isOn: true,
      colour: "#c69b6d",
      onSelect: NOOP
    }
  ],
  secondSpecs: null,
  previewName: "Ana",
  previewCls: "Warrior",
  previewRole: "melee",
  previewLine: "Ana, Fury",
  previewColour: "#c69b6d"
};

describe("CharacterStepDetails", () => {
  test("shows the main spec and the preview, without a second spec when there is none", () => {
    const html = renderToStaticMarkup(
      <CharacterStepDetails details={DETAILS} top={null} />
    );

    expect(html).toContain(COPY.mainSpec);
    expect(html).toContain(COPY.previewHeading);
    expect(html).toContain("Ana, Fury");
    expect(html).not.toContain(COPY.secondSpec);
  });
});
