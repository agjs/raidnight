import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterIdentityView } from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepIdentity } from "@/components/core/CharacterStepIdentity/CharacterStepIdentity";

const NOOP = (): void => undefined;

const IDENTITY: ICharacterIdentityView = {
  firstName: "Ana",
  surname: "Dawn",
  onFirstNameChange: NOOP,
  onSurnameChange: NOOP,
  regions: [{ key: "EU", label: "EU", isOn: true, onSelect: NOOP }],
  factions: [{ key: "Horde", label: "Horde", isOn: false, onSelect: NOOP }],
  classTiles: []
};

describe("CharacterStepIdentity", () => {
  test("asks for the name, the region, the faction and the class", () => {
    const html = renderToStaticMarkup(
      <CharacterStepIdentity identity={IDENTITY} />
    );

    expect(html).toContain(COPY.firstNameLabel);
    expect(html).toContain(COPY.regionHeading);
    expect(html).toContain(COPY.factionHeading);
    expect(html).toContain(COPY.classHeading);
    expect(html).toContain('value="Ana"');
  });
});
