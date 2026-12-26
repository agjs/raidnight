import { type ChangeEvent, useState } from "react";

import { useToast } from "@/components/ui/Toast/index";

import { useProposeSaleMutation } from "@/features/raid/Raid.sales.mutations";
import { COPY } from "@/features/raid/components/SaleDialog/SaleDialog.constants";
import type {
  ISaleDialogProps,
  ISaleDialogView
} from "@/features/raid/components/SaleDialog/SaleDialog.types";
import {
  freedText,
  isValidPrice,
  submitLabel
} from "@/features/raid/components/SaleDialog/SaleDialog.utils";

export function useSaleDialog(props: ISaleDialogProps): ISaleDialogView {
  const { raidId, item, reservedCount, onClose } = props;
  const propose = useProposeSaleMutation();
  const toast = useToast();
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const gold = Number(price);

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPrice(event.target.value);
  };

  const handleNoteChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNote(event.target.value);
  };

  const handleSubmit = () => {
    const trimmed = note.trim();

    propose.mutate([raidId, item.id, gold, trimmed === "" ? null : trimmed], {
      onSuccess: () => {
        toast(`${COPY.voting} ${item.name}.`);
        onClose();
      }
    });
  };

  return {
    price,
    note,
    submitLabel: submitLabel(gold),
    isSubmitDisabled: !isValidPrice(gold) || propose.isPending,
    freedText: freedText(reservedCount),
    errorMessage: propose.error?.message ?? null,
    handlePriceChange,
    handleNoteChange,
    handleSubmit
  };
}
