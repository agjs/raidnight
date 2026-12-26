import { useState } from "react";
import type { ChangeEvent } from "react";

import { communityPath, go } from "@/lib/community/community";

import { useToast } from "@/components/ui/Toast/index";

import { useCreateCommunityMutation } from "@/features/communities/Communities.mutations";
import {
  MIN_NAME_LENGTH,
  START_COMMUNITY_COPY
} from "@/features/communities/components/StartCommunity/StartCommunity.constants";
import type {
  IStartCommunityProps,
  IStartCommunityView
} from "@/features/communities/components/StartCommunity/StartCommunity.types";
import {
  cleanName,
  isNameLongEnough,
  slugOf
} from "@/features/communities/components/StartCommunity/StartCommunity.utils";

export function useStartCommunity(
  props: IStartCommunityProps
): IStartCommunityView {
  const create = useCreateCommunityMutation();
  const toast = useToast();
  const [name, setName] = useState("");
  const clean = cleanName(name);
  const slug = slugOf(clean);
  const ready = isNameLongEnough(clean);
  // HEAD shows the address once the address itself is long enough, not the name
  const addressReady = slug.length >= MIN_NAME_LENGTH;

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const onSubmit = () => {
    create.mutate([clean], {
      onSuccess: ({ slug: made }) => {
        toast(`${clean} is ready.`);
        go(communityPath(made, "/settings"));
      }
    });
  };

  return {
    name,
    onNameChange,
    addressReady,
    addressSlug: slug,
    canSubmit: ready && !create.isPending,
    startName: ready ? clean : START_COMMUNITY_COPY.aFallback,
    isCreating: create.isPending,
    errorMessage: create.error === null ? null : create.error.message,
    onSubmit,
    onCancel: props.onClose
  };
}
