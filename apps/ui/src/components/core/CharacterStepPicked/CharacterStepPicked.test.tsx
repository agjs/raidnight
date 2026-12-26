import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterPickedView } from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepPicked } from "@/components/core/CharacterStepPicked/CharacterStepPicked";

const NOOP = (): void => undefined;

const PICKED: ICharacterPickedView = {
  cls: "Warrior",
  firstName: "Ana",
  surname: "Dawn",
  nameStyle: {},
  isVerified: true,
  detail: "Level 80 · Horde",
  pickAnother: { onClick: NOOP },
  battlenetButton: null,
  onEdit: null,
  surnameInput: null,
  classTiles: null
};

describe("CharacterStepPicked", () => {
  test("a verified character shows the tick and the way to pick another", () => {
    const html = renderToStaticMarkup(<CharacterStepPicked picked={PICKED} />);

    expect(html).toContain(`title="${COPY.verifiedTitle}"`);
    expect(html).toContain(COPY.pickAnother);
    expect(html).not.toContain(COPY.changeDetails);
  });
});
