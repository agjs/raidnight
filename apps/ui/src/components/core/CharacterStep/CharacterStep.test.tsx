import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type {
  ICharacter,
  IOwnCharacter
} from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import { CharacterStepView } from "@/components/core/CharacterStep/CharacterStep";
import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepView } from "@/components/core/CharacterStep/CharacterStep.types";
import {
  accountDetail,
  isReadyStage,
  isSameCharacter,
  isVerifiedCharacter,
  openingStage,
  outcomeMessage,
  patchFromAccount,
  pickedDetail,
  previewLine,
  secondSpecChoices
} from "@/components/core/CharacterStep/CharacterStep.utils";
import { Tile } from "@/components/ui/Tile/index";

const NOOP = (): void => undefined;

const SPECS: ISpec[] = [
  { id: "Warrior/fury", cls: "Warrior", name: "Fury", role: "melee" },
  { id: "Warrior/protection", cls: "Warrior", name: "Protection", role: "tank" }
];

const DRAFT: ICharacter = {
  firstName: "Ana",
  surname: "Dawn",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "Warrior/protection",
  secondSpec: null
};

describe("openingStage", () => {
  test("?how=1 shows the first screen whatever is known", () => {
    expect(
      openingStage({
        preview: true,
        firstName: "Ana",
        hasAccountCharacters: true
      })
    ).toBe("how");
  });

  test("a character already named opens as a summary", () => {
    expect(
      openingStage({
        preview: false,
        firstName: "Ana",
        hasAccountCharacters: true
      })
    ).toBe("yours");
  });

  test("an empty name with a Battle.net list opens at the list", () => {
    expect(
      openingStage({
        preview: false,
        firstName: "  ",
        hasAccountCharacters: true
      })
    ).toBe("which");
    expect(
      openingStage({
        preview: false,
        firstName: "",
        hasAccountCharacters: false
      })
    ).toBe("how");
  });

  test("only the details screens count as ready", () => {
    expect(isReadyStage("hand")).toBe(true);
    expect(isReadyStage("yours")).toBe(true);
    expect(isReadyStage("how")).toBe(false);
  });
});

describe("account matching", () => {
  test("a Battle.net character with no surname matches on the first name and region", () => {
    const account = {
      firstName: "ana",
      surname: null,
      cls: "Warrior",
      faction: "Horde",
      level: 70,
      region: "EU"
    };

    expect(isSameCharacter(account, DRAFT)).toBe(true);
  });

  test("a different region does not match", () => {
    const account = {
      firstName: "Ana",
      surname: "Dawn",
      cls: "Warrior",
      faction: "Horde",
      level: 70,
      region: "US"
    };

    expect(isSameCharacter(account, DRAFT)).toBe(false);
  });

  test("a character verified earlier counts as verified", () => {
    const mine: IOwnCharacter[] = [
      {
        id: "1",
        verified: true,
        firstName: "ANA",
        surname: "dawn",
        cls: "Warrior",
        spec: "Warrior/fury",
        playingHere: true
      }
    ];

    expect(isVerifiedCharacter(mine, DRAFT, false)).toBe(true);
    expect(isVerifiedCharacter([], DRAFT, false)).toBe(false);
  });
});

describe("patchFromAccount", () => {
  test("a class change resets the spec and the second spec", () => {
    const picked = {
      firstName: "Ana",
      surname: "Dawn",
      cls: "Warrior",
      faction: "Alliance",
      level: 70,
      region: "US"
    };
    const patch = patchFromAccount(
      picked,
      { ...DRAFT, cls: "Mage", spec: "Mage/fire" },
      SPECS
    );

    expect(patch.cls).toBe("Warrior");
    expect(patch.spec).toBe("Warrior/fury");
    expect(patch.secondSpec).toBeNull();
    expect(patch.faction).toBe("Alliance");
    expect(patch.region).toBe("US");
  });

  test("the same class keeps the spec", () => {
    const picked = {
      firstName: "Ana",
      surname: null,
      cls: "Warrior",
      faction: null,
      level: null,
      region: "EU"
    };
    const patch = patchFromAccount(picked, DRAFT, SPECS);

    expect(patch.spec).toBeUndefined();
    expect(patch.surname).toBe("");
    expect(patch.faction).toBe("Horde");
  });
});

describe("text", () => {
  test("outcomes map to their message, unknown ones to nothing", () => {
    expect(outcomeMessage("taken")).toBe(
      "That Battle.net account is linked to another player."
    );
    expect(outcomeMessage("nope")).toBeNull();
    expect(outcomeMessage(null)).toBeNull();
  });

  test("the account line leaves out what Blizzard did not give", () => {
    expect(
      accountDetail({
        firstName: "Ana",
        surname: null,
        cls: null,
        faction: null,
        level: null,
        region: "EU"
      })
    ).toBe("EU");
    expect(
      accountDetail({
        firstName: "Ana",
        surname: null,
        cls: "Warrior",
        faction: "Horde",
        level: 70,
        region: "EU"
      })
    ).toBe("Level 70 · Warrior · EU · Horde");
  });

  test("the picked line says whether it is proven", () => {
    expect(pickedDetail(DRAFT, 70, true)).toBe(
      "Level 70 · Warrior · EU · Horde · verified with Battle.net"
    );
    expect(pickedDetail(DRAFT, null, false)).toBe(
      "Warrior · EU · Horde · not verified yet"
    );
  });

  test("the preview names the second spec only when there is one", () => {
    expect(previewLine(DRAFT, SPECS[1], undefined)).toBe(
      "Warrior · Protection · EU · Horde"
    );
    expect(previewLine(DRAFT, SPECS[1], SPECS[0])).toBe(
      "Warrior · Protection · EU · Horde · second spec Fury"
    );
  });

  test("second specs skip roles the main spec already has", () => {
    expect(
      secondSpecChoices(SPECS, "Warrior/protection", SPECS[1]).map((s) => s.id)
    ).toEqual(["Warrior/fury"]);
  });

  test("a class colour becomes the --c variable", () => {
    expect(
      renderToStaticMarkup(
        <Tile variant='choice' colour='#c69b6d'>
          Warrior
        </Tile>
      )
    ).toContain('style="--c:#c69b6d"');
  });
});

describe("CharacterStepView", () => {
  test("the first screen offers Battle.net first and typing in second", () => {
    const view: ICharacterStepView = {
      stage: { kind: "how", outcomeText: null, onBattlenet: NOOP, onHand: NOOP }
    };
    const html = renderToStaticMarkup(<CharacterStepView view={view} />);

    expect(html).toContain(COPY.recommended);
    expect(html).toContain(COPY.bringFromBattlenet);
    expect(html).toContain(COPY.typeItIn);
  });
});
