import type { IUsualSlot } from "@/lib/time/Time.types";

export interface ITimesStepProps {
  usual: IUsualSlot[];
}

export interface ITimesStepView {
  usual: IUsualSlot[];
}

export interface ITimesStepViewProps {
  view: ITimesStepView;
}
