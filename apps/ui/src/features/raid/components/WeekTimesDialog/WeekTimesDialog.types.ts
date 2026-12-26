import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IWeekTimesDialogProps {
  usual: IUsualSlot[];
  onClose: () => void;
}
