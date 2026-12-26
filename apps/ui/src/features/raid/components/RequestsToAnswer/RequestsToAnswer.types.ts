import type { IBossRequest, IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRequestsToAnswerProps {
  requests: IBossRequest[];
  plan: IRaidPlan;
}

export interface IRequestToAnswer {
  request: IBossRequest;
  bossName: string;
  onApprove: () => void;
  onDecline: () => void;
}

export interface IRequestsToAnswerView {
  label: string;
  rows: IRequestToAnswer[];
  isPending: boolean;
}
