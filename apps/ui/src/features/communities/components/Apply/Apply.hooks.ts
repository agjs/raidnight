import { useState } from "react";

import { useSpecs } from "@/lib/catalog/Catalog.queries";
import { useSaveCharacterMutation } from "@/lib/character/Character.mutations";
import type {
  ICharacter,
  IOwnCharacter
} from "@/lib/character/Character.types";
import { classColour } from "@/lib/game/classes";
import { GROUP_NAME, type RoleGroup } from "@/lib/game/specs";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";
import { useCharacter, useMyCharacters } from "@/lib/session/Session.queries";
import { WEEKDAYS } from "@/lib/time/weekdays.constants";

import { useApplyMutation } from "@/features/communities/Communities.mutations";
import { COPY } from "@/features/communities/components/Apply/Apply.constants";
import type {
  IApplyCharacterProps,
  IApplyFormProps,
  IApplyFormView,
  IApplyView,
  ICharacterRow
} from "@/features/communities/components/Apply/Apply.types";
import {
  characterLine,
  eveningsNoteOf,
  groupsOfClass,
  ownGroups,
  toggled
} from "@/features/communities/components/Apply/Apply.utils";

/**
 * Which of its screens the drawer is on. A player with no character makes one first; one who has applied already
 * (`hasAsked`) is told so, whether they did it just now or before.
 */
export function useApply(hasAsked: boolean): {
  view: IApplyView;
  onSent: () => void;
} {
  const { data: start } = useCharacter();
  const { data: characters } = useMyCharacters();
  const { data: specs } = useSpecs();
  const [isSent, setIsSent] = useState(false);

  const onSent = () => {
    setIsSent(true);
  };

  if (isSent || hasAsked) {
    return { view: { kind: "sent" }, onSent };
  }

  if (!start || !characters || !specs) {
    return { view: { kind: "loading" }, onSent };
  }

  return {
    view:
      characters.length === 0
        ? { kind: "character", start, specs }
        : { kind: "form", characters, specs },
    onSent
  };
}

/** The first character, made inside the application. Saving it brings the application itself. */
export function useApplyCharacter({ start }: IApplyCharacterProps) {
  const [draft, setDraft] = useState<ICharacter>(start);
  const [isReady, setIsReady] = useState(false);
  const save = useSaveCharacterMutation();
  const isNamed = draft.firstName.trim() !== "" && draft.surname.trim() !== "";

  return {
    draft,
    setDraft,
    isReady,
    setIsReady,
    error: save.error?.message ?? (isNamed ? null : COPY.nameMissing),
    isSaveDisabled: save.isPending || !isNamed,
    onSave: () => {
      save.mutate([draft]);
    }
  };
}

/** The character applied with, and the list to change it while that is open. */
function usePickedCharacter(characters: IOwnCharacter[]) {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [isChanging, setIsChanging] = useState(false);
  const picked =
    characters.find(({ id }) => id === pickedId) ??
    characters.find(({ playingHere }) => playingHere) ??
    characters[0];

  return { picked, setPickedId, isChanging, setIsChanging };
}

export function useApplyForm({
  community,
  characters,
  specs,
  onSent
}: IApplyFormProps): IApplyFormView | null {
  const { picked, setPickedId, isChanging, setIsChanging } =
    usePickedCharacter(characters);
  // null until the player chooses: then it is the role their character plays
  const [groups, setGroups] = useState<RoleGroup[] | null>(null);
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [message, setMessage] = useState<IRichTextDoc | null>(null);
  const apply = useApplyMutation();

  if (picked === undefined) {
    return null;
  }

  const chosenGroups = groups ?? ownGroups(picked, specs);

  const rowOf = (character: IOwnCharacter): ICharacterRow => ({
    id: character.id,
    character,
    name: `${character.firstName} ${character.surname}`.trim(),
    colour: classColour(character.cls),
    line: characterLine(character, specs),
    isOn: character.id === picked.id,
    onPick: () => {
      setPickedId(character.id);
      setGroups(null);
      setIsChanging(false);
    }
  });

  return {
    picked: rowOf(picked),
    choices: isChanging ? characters.map(rowOf) : null,
    onChange:
      characters.length > 1 && !isChanging
        ? () => {
            setIsChanging(true);
          }
        : null,
    groups: groupsOfClass(picked.cls, specs).map((group) => ({
      value: group,
      label: GROUP_NAME[group],
      isOn: chosenGroups.includes(group),
      onToggle: () => {
        setGroups(toggled(chosenGroups, group));
      }
    })),
    evenings: WEEKDAYS.map((label, day) => ({
      value: day,
      label,
      isOn: weekdays.includes(day),
      onToggle: () => {
        setWeekdays(toggled(weekdays, day));
      }
    })),
    eveningsNote: eveningsNoteOf(weekdays, community.recentRaids),
    onMessage: setMessage,
    error: apply.error?.message ?? null,
    isSending: apply.isPending,
    onSend: () => {
      apply.mutate(
        [
          community.slug,
          {
            characterId: picked.id,
            groups: chosenGroups,
            weekdays,
            messageDoc: message
          }
        ],
        { onSuccess: onSent }
      );
    }
  };
}
