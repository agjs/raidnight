import type { ChangeEvent } from "react";

import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import { CLASSES, classColour } from "@/lib/game/classes";
import { ROLE_NAME } from "@/lib/game/specs";

import {
  FACTIONS,
  REGIONS
} from "@/components/core/CharacterStep/CharacterStep.constants";
import type {
  CharacterSetPatch,
  ICharacterChoiceView,
  ICharacterClassTileView,
  ICharacterDetailsView,
  ICharacterIdentityView,
  ICharacterSpecTileView
} from "@/components/core/CharacterStep/CharacterStep.types";
import {
  previewLine,
  previewName,
  roleOfMainSpec,
  secondSpecChoices
} from "@/components/core/CharacterStep/CharacterStep.utils";

export function identityView(
  draft: ICharacter,
  set: CharacterSetPatch,
  specs: ISpec[]
): ICharacterIdentityView {
  return {
    firstName: draft.firstName,
    surname: draft.surname,
    onFirstNameChange: (event: ChangeEvent<HTMLInputElement>) => {
      set({ firstName: event.target.value });
    },
    onSurnameChange: surnameChange(set),
    regions: REGIONS.map((r) =>
      choiceView(r, r === draft.region, () => {
        set({ region: r });
      })
    ),
    factions: FACTIONS.map((f) =>
      choiceView(f, f === draft.faction, () => {
        set({ faction: f });
      })
    ),
    classTiles: classTilesView(draft, specs, set)
  };
}

export function surnameChange(set: CharacterSetPatch) {
  return (event: ChangeEvent<HTMLInputElement>) => {
    set({ surname: event.target.value });
  };
}

function choiceView(
  value: string,
  isOn: boolean,
  onSelect: () => void
): ICharacterChoiceView {
  return { key: value, label: value, isOn, onSelect };
}

export function classTilesView(
  draft: ICharacter,
  specs: ISpec[],
  set: CharacterSetPatch
): ICharacterClassTileView[] {
  return CLASSES.map((cls) => ({
    cls,
    isOn: cls === draft.cls,
    colour: classColour(cls),
    onSelect: () => {
      const first = specs.find((s) => s.cls === cls);

      if (first !== undefined) {
        set({ cls, spec: first.id, secondSpec: null });
      }
    }
  }));
}

export function detailsView(
  draft: ICharacter,
  specs: ISpec[],
  set: CharacterSetPatch
): ICharacterDetailsView {
  const classSpecs = specs.filter((s) => s.cls === draft.cls);
  const main = specs.find((s) => s.id === draft.spec);
  const second = specs.find((s) => s.id === draft.secondSpec);
  const seconds = secondSpecChoices(classSpecs, draft.spec, main);
  const colour = classColour(draft.cls);

  return {
    mainTiles: classSpecs.map((s) =>
      specTile(s, s.id === draft.spec, colour, () => {
        set({
          spec: s.id,
          secondSpec: draft.secondSpec === s.id ? null : draft.secondSpec
        });
      })
    ),
    secondSpecs:
      seconds.length === 0
        ? null
        : {
            noneTile: {
              isOn: draft.secondSpec === null,
              onSelect: () => {
                set({ secondSpec: null });
              }
            },
            tiles: seconds.map((s) =>
              specTile(s, s.id === draft.secondSpec, colour, () => {
                set({ secondSpec: s.id });
              })
            )
          },
    previewName: previewName(draft.firstName),
    previewCls: draft.cls,
    previewRole: roleOfMainSpec(main),
    previewLine: previewLine(draft, main, second),
    previewColour: colour
  };
}

function specTile(
  spec: ISpec,
  isOn: boolean,
  colour: string,
  onSelect: () => void
): ICharacterSpecTileView {
  return {
    id: spec.id,
    name: spec.name,
    role: spec.role,
    roleName: ROLE_NAME[spec.role],
    isOn,
    colour,
    onSelect
  };
}
