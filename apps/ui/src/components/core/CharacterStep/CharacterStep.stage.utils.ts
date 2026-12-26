import type { IBattlenetCharacter } from "@/lib/character/Character.types";
import { classColour } from "@/lib/game/classes";

import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import {
  classTilesView,
  detailsView,
  identityView,
  surnameChange
} from "@/components/core/CharacterStep/CharacterStep.form.utils";
import type {
  ICharacterAccountRowView,
  ICharacterPickedView,
  ICharacterStageInputs,
  ICharacterStageView
} from "@/components/core/CharacterStep/CharacterStep.types";
import {
  accountDetail,
  findClass,
  nameColourStyle,
  nonEmptyOrNull,
  outcomeMessage,
  pickedDetail,
  startBattlenetLocation
} from "@/components/core/CharacterStep/CharacterStep.utils";

/** Sends the player to Battle.net to prove the character, and comes back to this page. */
function startBattlenet(): void {
  window.location.href = startBattlenetLocation(window.location.pathname);
}

export function stageView(inputs: ICharacterStageInputs): ICharacterStageView {
  const goHand = () => {
    inputs.go("hand");
  };

  if (inputs.stage === "how") {
    return {
      kind: "how",
      outcomeText: outcomeMessage(inputs.outcome),
      onBattlenet: startBattlenet,
      onHand: goHand
    };
  }

  if (inputs.stage === "which") {
    return {
      kind: "which",
      rows: inputs.account.map((c) => accountRow(c, inputs.pick)),
      onHand: goHand
    };
  }

  const details = detailsView(inputs.draft, inputs.specs, inputs.set);

  if (inputs.stage === "hand") {
    return {
      kind: "hand",
      identity: identityView(inputs.draft, inputs.set, inputs.specs),
      details,
      onBattlenetInstead: () => {
        if (inputs.hasAccount) {
          inputs.go("which");

          return;
        }

        startBattlenet();
      }
    };
  }

  return {
    kind: "yours",
    picked: pickedView(inputs),
    details
  };
}

function pickedView(inputs: ICharacterStageInputs): ICharacterPickedView {
  const { draft, verified, fromAccount, set, hasAccount } = inputs;

  const goWhich = () => {
    inputs.go("which");
  };

  const goHand = () => {
    inputs.go("hand");
  };

  const hasNoSurname = fromAccount?.surname === null;
  const hasUnknownClass =
    fromAccount !== null && findClass(fromAccount.cls) === undefined;

  return {
    cls: draft.cls,
    firstName: draft.firstName,
    surname: draft.surname,
    nameStyle: nameColourStyle(classColour(draft.cls)),
    isVerified: verified,
    detail: pickedDetail(draft, fromAccount?.level ?? null, verified),
    pickAnother: verified && hasAccount ? { onClick: goWhich } : null,
    battlenetButton: verified
      ? null
      : {
          label: hasAccount ? COPY.pickFromBattlenet : COPY.verifyWithBattlenet,
          onClick: hasAccount ? goWhich : startBattlenet
        },
    onEdit: verified ? null : goHand,
    surnameInput: hasNoSurname
      ? { value: draft.surname, onChange: surnameChange(set) }
      : null,
    classTiles: hasUnknownClass
      ? classTilesView(draft, inputs.specs, set)
      : null
  };
}

function accountRow(
  c: IBattlenetCharacter,
  onPick: (c: IBattlenetCharacter) => void
): ICharacterAccountRowView {
  const cls = findClass(c.cls) ?? null;

  return {
    key: `${c.region}-${c.firstName}-${c.surname ?? ""}`,
    cls,
    nameStyle: cls === null ? undefined : nameColourStyle(classColour(cls)),
    firstName: c.firstName,
    surname: nonEmptyOrNull(c.surname),
    detail: accountDetail(c),
    onPick: () => {
      onPick(c);
    }
  };
}
