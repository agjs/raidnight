import { useState } from "react";

import { permissionsOf } from "@/lib/community/permissions";
import type { ClassName } from "@/lib/game/Game.types";
import { classOf } from "@/lib/game/Game.utils";
import { classColour } from "@/lib/game/classes";
import { GROUP_NAME, ROLE_GROUPS, type RoleGroup } from "@/lib/game/specs";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useSaveRecruitingMutation } from "@/features/communities/Communities.mutations";
import { useRecruiting } from "@/features/communities/Communities.recruiting.queries";
import type {
  IRecruitingBody,
  IWanted
} from "@/features/communities/Communities.types";
import {
  COPY,
  LEVEL_CHOICES
} from "@/features/communities/components/Recruiting/Recruiting.constants";
import type {
  IRecruitingCell,
  IRecruitingFormView,
  IRecruitingRow
} from "@/features/communities/components/Recruiting/Recruiting.types";
import {
  isSameRecruiting,
  levelOf,
  shortTextOf,
  withLevel
} from "@/features/communities/components/Recruiting/Recruiting.utils";

/** Leaders only: what is saved, once it has loaded. */
export function useRecruitingPage(): {
  isLoaded: boolean;
  canChoose: boolean;
  communityName: string;
} {
  const { data: session } = useSession();

  return {
    isLoaded: session !== undefined,
    canChoose: permissionsOf(session).plan,
    communityName: session?.community?.name ?? ""
  };
}

export function useSavedRecruiting(): IRecruitingBody | undefined {
  return useRecruiting().data;
}

function rowsOf(
  choices: IRecruitingBody["choices"],
  draft: IWanted[],
  onDraft: (draft: IWanted[]) => void
): IRecruitingRow[] {
  const cellOf = (
    cls: ClassName,
    group: RoleGroup,
    playable: boolean
  ): IRecruitingCell => ({
    group,
    role: GROUP_NAME[group],
    label: `${cls} ${GROUP_NAME[group].toLowerCase()}`,
    options: playable
      ? LEVEL_CHOICES.map(({ level, label }) => ({
          label,
          isOn: levelOf(draft, cls, group) === level,
          onPick: () => {
            onDraft(withLevel(draft, cls, group, level));
          }
        }))
      : null
  });

  return choices.map(({ cls: name, groups }) => {
    const cls = classOf(name);

    return {
      cls,
      colour: classColour(cls),
      cells: ROLE_GROUPS.map((group) =>
        cellOf(cls, group, groups.includes(group))
      )
    };
  });
}

export function useRecruitingForm(saved: IRecruitingBody): IRecruitingFormView {
  const [draft, setDraft] = useState<IWanted[]>(saved.recruiting);
  const [isContact, setIsContact] = useState(saved.youAreContact);
  const save = useSaveRecruitingMutation();
  const toast = useToast();
  const { data: session } = useSession();
  const isSaved =
    isSameRecruiting(draft, saved.recruiting) &&
    isContact === saved.youAreContact;

  return {
    shortText: shortTextOf(saved.needed),
    rows: rowsOf(saved.choices, draft, setDraft),
    contact: {
      isOn: isContact,
      isDisabled: saved.you === null,
      you: saved.you?.name ?? null,
      other: saved.youAreContact ? null : (saved.contact?.name ?? null),
      onToggle: () => {
        setIsContact(!isContact);
      }
    },
    isSaveDisabled: isSaved || save.isPending,
    onSave: () => {
      save.mutate([{ recruiting: draft, contact: isContact }], {
        onSuccess: () => {
          toast(COPY.saved);
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    },
    pagePath: `/communities/${encodeURIComponent(session?.community?.slug ?? "")}`
  };
}
