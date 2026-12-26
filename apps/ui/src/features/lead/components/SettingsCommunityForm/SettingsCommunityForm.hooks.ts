import { type ChangeEvent, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { useToast } from "@/components/ui/Toast/index";

import type { ICommunitySettings } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.constants";
import type {
  ICommunityDraft,
  ICrestOptionView,
  ISettingsCommunityFormView,
  TCommunitySaveInput
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.types";
import {
  buildCommunitySavePayload,
  isCommunityDirty,
  isRenamedTo,
  publicNote,
  toSentence
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.utils";

/**
 * Holds the community form: the fields, the Save and Close actions, and the close dialog.
 * Save and Close run without the usual refresh of everything, which would ask about the old
 * address after a rename or a close and send the page there.
 */
export function useSettingsCommunityForm(
  initial: ICommunitySettings
): ISettingsCommunityFormView {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [closing, setClosing] = useState(false);
  const [name, setName] = useState(initial.name);
  const [about, setAbout] = useState(initial.about ?? "");
  const [discordUrl, setDiscordUrl] = useState(initial.discordUrl ?? "");
  const [gameInvite, setGameInvite] = useState(initial.gameInvite ?? "");
  const [listed, setListed] = useState(initial.listed);
  const [crest, setCrest] = useState(initial.crest ?? "");

  const say = (err: Error) => {
    toast(toSentence(err.message));
  };

  const save = useMutation({
    mutationFn: (input: TCommunitySaveInput) =>
      unwrap(apiClient.PUT("/api/admin/community", { body: input })),
    onSuccess: (res) => {
      if (res.slug !== initial.slug) {
        window.location.assign(`/c/${encodeURIComponent(res.slug)}/settings`);
      } else {
        void queryClient.invalidateQueries();
        toast(COPY.savedToast);
      }
    },
    onError: say
  });

  const close = useMutation({
    mutationFn: async () => {
      await apiClient.POST("/api/admin/community/close");
    },
    onSuccess: () => {
      window.location.assign("/communities");
    },
    onError: (err: Error) => {
      say(err);
      setClosing(false);
    }
  });

  const draft: ICommunityDraft = {
    name,
    about,
    discordUrl,
    gameInvite,
    listed,
    crest
  };
  const isRenamed = isRenamedTo(name, initial.name);
  const dirty = isCommunityDirty(draft, initial);

  const onSave = () => {
    save.mutate(buildCommunitySavePayload(draft, initial));
  };

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const onAboutChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setAbout(event.target.value);
  };

  const onDiscordUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDiscordUrl(event.target.value);
  };

  const onGameInviteChange = (event: ChangeEvent<HTMLInputElement>) => {
    setGameInvite(event.target.value);
  };

  const onMakePrivate = () => {
    setListed(false);
  };

  const onMakePublic = () => {
    setListed(true);
  };

  const onRequestClose = () => {
    setClosing(true);
  };

  const onKeepClosing = () => {
    setClosing(false);
  };

  const onConfirmClose = () => {
    close.mutate();
  };

  const crestOptions: ICrestOptionView[] | undefined = initial.crests?.map(
    (option) => ({
      key: option.key,
      name: option.name,
      selected: crest === option.key,
      onSelect: () => {
        setCrest(option.key);
      }
    })
  );

  return {
    title: COPY.title,
    viewHref: `/communities/${encodeURIComponent(initial.slug)}`,
    saveLabel: dirty ? COPY.savePage : COPY.saved,
    isSaveDisabled: !dirty || save.isPending,
    onSave,
    onRequestClose,
    name,
    isRenamed,
    onNameChange,
    crestOptions,
    aboutLabel: `What ${initial.name} is about`,
    about,
    onAboutChange,
    discordUrl,
    onDiscordUrlChange,
    gameInvite,
    onGameInviteChange,
    visibilityNote: publicNote(listed, initial),
    isPrivateSelected: !listed,
    isPublicSelected: listed,
    onMakePrivate,
    onMakePublic,
    closeDialog: closing
      ? {
          title: `Close ${initial.name}?`,
          isPending: close.isPending,
          onConfirm: onConfirmClose,
          onKeep: onKeepClosing,
          onClose: onKeepClosing
        }
      : undefined
  };
}
