import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IRaidTimesDialogProps {
  usual: IUsualSlot[];
  onClose: () => void;
}
