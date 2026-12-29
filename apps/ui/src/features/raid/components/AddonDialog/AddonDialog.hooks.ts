import { type ChangeEvent, useState } from "react";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { useToast } from "@/components/ui/Toast/index";

import { useSendAddonReportMutation } from "@/features/raid/Raid.attendance.mutations";
import type { IAddonReportView } from "@/features/raid/Raid.types";
import { COPY } from "@/features/raid/components/AddonDialog/AddonDialog.constants";
import type {
  IAddonDialogProps,
  IAddonPlanCopy,
  IAddonReport
} from "@/features/raid/components/AddonDialog/AddonDialog.types";
import {
  copyFailureText,
  planCopiedText
} from "@/features/raid/components/AddonDialog/AddonDialog.utils";

export function useAddonPlanCopy(raidId: string): IAddonPlanCopy {
  const toast = useToast();
  const [isCopying, setIsCopying] = useState(false);

  const copyPlan = async () => {
    setIsCopying(true);

    try {
      const plan = await unwrap(
        apiClient.GET("/api/lead/raids/{id}/addon-plan", {
          params: { path: { id: raidId } }
        })
      );

      await navigator.clipboard.writeText(plan.text);
      toast(planCopiedText(plan.players, plan.reserves));
    } catch (failure) {
      toast(copyFailureText(failure));
    } finally {
      setIsCopying(false);
    }
  };

  return {
    isCopying,
    onCopy: () => {
      void copyPlan();
    }
  };
}

export function useAddonReport({
  raid,
  started,
  onClose,
  onSaved
}: IAddonDialogProps): IAddonReport {
  const toast = useToast();
  const send = useSendAddonReportMutation();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<IAddonReportView | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sendReport = (save: boolean) => {
    setErrorMessage(null);
    send.mutate([raid.id, text, save], {
      onSuccess: (result) => {
        if (!save) {
          setPreview(result);

          return;
        }

        toast(COPY.saved);
        onClose();
        onSaved();
      },
      onError: (failure) => {
        setPreview(null);
        setErrorMessage(failure.message);
      }
    });
  };

  return {
    text,
    preview,
    errorMessage,
    isReadShown: started && preview === null,
    isSaveShown: started && preview !== null,
    isReadDisabled: text.trim() === "" || send.isPending,
    isSaveDisabled: send.isPending,
    onTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
      setText(event.target.value);
      setPreview(null);
      setErrorMessage(null);
    },
    onRead: () => {
      sendReport(false);
    },
    onSave: () => {
      sendReport(true);
    }
  };
}
