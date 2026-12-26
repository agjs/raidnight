import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterAccountRowView } from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepWhich } from "@/components/core/CharacterStepWhich/CharacterStepWhich";

const NOOP = (): void => undefined;

const ROWS: ICharacterAccountRowView[] = [
  {
    key: "Ana-EU",
    cls: "Warrior",
    nameStyle: undefined,
    firstName: "Ana",
    surname: "Dawn",
    detail: "Level 80 · Horde",
    onPick: NOOP
  },
  {
    key: "Bo-EU",
    cls: null,
    nameStyle: undefined,
    firstName: "Bo",
    surname: null,
    detail: "Level 12 · Alliance",
    onPick: NOOP
  }
];

describe("CharacterStepWhich", () => {
  test("lists each account character as a row, with the heading and the way out", () => {
    const html = renderToStaticMarkup(
      <CharacterStepWhich rows={ROWS} onHand={NOOP} />
    );

    expect(html).toContain(COPY.whichOne);
    expect(html).toContain("Level 80 · Horde");
    expect(html).toContain("Level 12 · Alliance");
    expect(html).toContain(COPY.notInList);
  });
});
