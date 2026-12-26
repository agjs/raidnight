import { describe, expect, test } from "bun:test";

import type {
  IBattlenetCharacter,
  ICharacter
} from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import { stageView } from "@/components/core/CharacterStep/CharacterStep.stage.utils";
import type {
  CharacterStage,
  ICharacterStageInputs
} from "@/components/core/CharacterStep/CharacterStep.types";

const draft: ICharacter = {
  firstName: "Brakk",
  surname: "Stone",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "warrior/fury",
  secondSpec: "warrior/protection"
};

const specs: ISpec[] = [
  { id: "warrior/fury", cls: "Warrior", name: "Fury", role: "melee" },
  {
    id: "warrior/protection",
    cls: "Warrior",
    name: "Protection",
    role: "tank"
  },
  { id: "mage/fire", cls: "Mage", name: "Fire", role: "ranged" }
];

const account: IBattlenetCharacter = {
  firstName: "Mira",
  surname: null,
  cls: "Mage",
  faction: "Horde",
  level: 70,
  region: "EU"
};

function inputs(
  stage: CharacterStage,
  moves: CharacterStage[],
  changes: Partial<ICharacterStageInputs> = {}
): ICharacterStageInputs {
  return {
    stage,
    outcome: null,
    account: [account],
    hasAccount: true,
    draft,
    specs,
    fromAccount: null,
    verified: false,
    set: () => undefined,
    go: (next) => moves.push(next),
    pick: () => undefined,
    ...changes
  };
}

describe("stageView", () => {
  test("which lists the account and leads to typing by hand", () => {
    const moves: CharacterStage[] = [];
    const view = stageView(inputs("which", moves));

    if (view.kind !== "which") {
      throw new Error("expected the which screen");
    }

    expect(view.rows.map((r) => [r.key, r.surname])).toEqual([
      ["EU-Mira-", null]
    ]);
    view.onHand();
    expect(moves).toEqual(["hand"]);
  });

  test("hand goes back to the account list when there is one", () => {
    const moves: CharacterStage[] = [];
    const view = stageView(inputs("hand", moves));

    if (view.kind !== "hand") {
      throw new Error("expected the hand screen");
    }

    view.onBattlenetInstead();
    expect(moves).toEqual(["which"]);
  });

  test("a verified pick cannot be edited but another can be picked", () => {
    const moves: CharacterStage[] = [];
    const view = stageView(
      inputs("yours", moves, { verified: true, fromAccount: account })
    );

    if (view.kind !== "yours") {
      throw new Error("expected the yours screen");
    }

    expect(view.picked.onEdit).toBeNull();
    expect(view.picked.battlenetButton).toBeNull();
    expect(view.picked.surnameInput?.value).toBe("Stone");
    view.picked.pickAnother?.onClick();
    expect(moves).toEqual(["which"]);
  });
});
