import { type ChangeEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSaveCharacterMutation } from "@/lib/character/Character.mutations";
import type { ICharacter, IMyProfile } from "@/lib/character/Character.types";

import { useToast } from "@/components/ui/Toast/index";

import { useSaveMyProfileMutation } from "@/features/you/You.profile.mutations";
import {
  startingProfessions,
  toggleProfession
} from "@/features/you/components/ProfileEdit/ProfileEdit.utils";
import { COPY } from "@/features/you/components/ProfileEditForm/ProfileEditForm.constants";
import type {
  ICoverOptionView,
  IProfessionsView,
  IProfileEditFormProps,
  IProfileEditFormView
} from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";
import {
  coverSrc,
  professionsCaption,
  savedToast,
  startingCover
} from "@/features/you/components/ProfileEditForm/ProfileEditForm.utils";

/** What the form holds while it is open: the character, the about lines, the cover and the professions picked. */
export function useProfileDraft(mine: IMyProfile, start: ICharacter) {
  const [draft, setDraft] = useState(start);
  const [realName, setRealName] = useState(mine.profile?.realName ?? "");
  const [about, setAbout] = useState(mine.profile?.about ?? "");
  const firstCover: { key: string } | undefined = mine.covers[0];
  const [cover, setCover] = useState(
    startingCover(mine.profile?.cover, firstCover?.key)
  );
  const [picked, setPicked] = useState<string[]>(
    startingProfessions(mine.profile?.professions ?? [], mine.choices)
  );

  const toggle = (name: string) => {
    setPicked((current) => toggleProfession(current, name, mine.limit));
  };

  return {
    draft,
    setDraft,
    realName,
    setRealName,
    about,
    setAbout,
    cover,
    setCover,
    picked,
    toggle
  };
}

/** Save and leave: the character first, then the profile lines when editing one. */
export function useProfileSave(
  props: IProfileEditFormProps & {
    realName: string;
    about: string;
    cover: string;
    picked: string[];
    draft: ICharacter;
  }
) {
  const navigate = useNavigate();
  const toast = useToast();
  const saveCharacter = useSaveCharacterMutation();
  const saveProfile = useSaveMyProfileMutation();
  const isBusy = saveCharacter.isPending || saveProfile.isPending;

  const back = () => {
    void navigate(props.adding ? "/me/account" : "/me");
  };

  const submit = async () => {
    if (props.draft.firstName.trim() === "") {
      toast(COPY.needFirstName);

      return;
    }

    try {
      await saveCharacter.mutateAsync([props.draft, props.adding]);

      if (!props.adding) {
        await saveProfile.mutateAsync([
          {
            realName: props.realName,
            about: props.about,
            cover: props.cover,
            professions: props.mine.fromGame ? undefined : props.picked
          }
        ]);
      }

      toast(savedToast(props.adding, props.draft.firstName));
      back();
    } catch (err) {
      toast(err instanceof Error ? err.message : COPY.notSaved);
    }
  };

  return {
    isBusy,
    onCancel: back,
    onSave: () => {
      void submit();
    }
  };
}

/** The whole form: what it shows, and what Save and Cancel do. */
export function useProfileEditForm(
  props: IProfileEditFormProps
): IProfileEditFormView {
  const { mine, start, specs, adding } = props;
  const state = useProfileDraft(mine, start);
  const save = useProfileSave({ ...props, ...state });

  return {
    title: adding ? COPY.addTitle : COPY.editTitle,
    subtitle: adding ? COPY.addSub : COPY.editSub,
    saveLabel: adding ? COPY.add : COPY.save,
    isBusy: save.isBusy,
    onCancel: save.onCancel,
    onSave: save.onSave,
    characterHeading: adding ? COPY.characterAddHeading : COPY.characterHeading,
    draft: state.draft,
    specs,
    onCharacterChange: state.setDraft,
    extras: adding ? null : extrasView(mine, state)
  };
}

function extrasView(
  mine: IMyProfile,
  state: ReturnType<typeof useProfileDraft>
): IProfileEditFormView["extras"] {
  return {
    covers: mine.covers.map((c): ICoverOptionView => ({
      key: c.key,
      name: c.name,
      src: coverSrc(c.key),
      isOn: state.cover === c.key,
      onSelect: () => {
        state.setCover(c.key);
      }
    })),
    realName: state.realName,
    onRealNameChange: (event: ChangeEvent<HTMLInputElement>) => {
      state.setRealName(event.target.value);
    },
    about: state.about,
    onAboutChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
      state.setAbout(event.target.value);
    },
    professionsCaption: mine.fromGame
      ? COPY.professionsFromGame
      : professionsCaption(mine.limit, state.picked.length),
    professions: professionsView(mine, state)
  };
}

function professionsView(
  mine: IMyProfile,
  state: ReturnType<typeof useProfileDraft>
): IProfessionsView {
  if (mine.fromGame) {
    return {
      fromGame: true,
      owned: (mine.profile?.professions ?? []).map((p) => ({
        name: p.name,
        makes: p.makes,
        skill: p.skill
      }))
    };
  }

  return {
    fromGame: false,
    choices: mine.choices.map((c) => {
      const isOn = state.picked.includes(c.name);

      return {
        name: c.name,
        makes: c.makes,
        isOn,
        isDisabled: !isOn && state.picked.length >= mine.limit,
        onToggle: () => {
          state.toggle(c.name);
        }
      };
    })
  };
}
