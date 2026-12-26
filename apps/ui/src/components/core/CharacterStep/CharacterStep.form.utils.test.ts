import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import {
  classTilesView,
  detailsView,
  identityView
} from "@/components/core/CharacterStep/CharacterStep.form.utils";
import type { ICharacterPatch } from "@/components/core/CharacterStep/CharacterStep.types";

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

describe("identityView", () => {
  test("marks the chosen region and faction and writes the one selected", () => {
    const patches: ICharacterPatch[] = [];
    const view = identityView(draft, (p) => patches.push(p), specs);

    expect(view.regions.filter((r) => r.isOn).map((r) => r.key)).toEqual([
      "EU"
    ]);
    expect(view.factions.filter((f) => f.isOn).map((f) => f.key)).toEqual([
      "Horde"
    ]);
    view.regions.find((r) => r.key === "US")?.onSelect();
    expect(patches).toEqual([{ region: "US" }]);
  });
});

describe("classTilesView", () => {
  test("picking a class takes its first spec and drops the second", () => {
    const patches: ICharacterPatch[] = [];
    const tiles = classTilesView(draft, specs, (p) => patches.push(p));

    tiles.find((t) => t.cls === "Mage")?.onSelect();
    expect(patches).toEqual([
      { cls: "Mage", spec: "mage/fire", secondSpec: null }
    ]);
  });
});

describe("detailsView", () => {
  test("offers the class's specs and clears a second spec made main", () => {
    const patches: ICharacterPatch[] = [];
    const view = detailsView(draft, specs, (p) => patches.push(p));

    expect(view.mainTiles.map((t) => [t.name, t.isOn])).toEqual([
      ["Fury", true],
      ["Protection", false]
    ]);
    expect(view.previewRole).toBe("melee");
    view.mainTiles[1]?.onSelect();
    expect(patches).toEqual([{ spec: "warrior/protection", secondSpec: null }]);
  });
});
