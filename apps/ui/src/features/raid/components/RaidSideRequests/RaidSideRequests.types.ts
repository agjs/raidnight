import type { IBossRequest, IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRaidSideRequestsProps {
  requests: IBossRequest[];
  plan: IRaidPlan;
}

export interface IRaidSideRequest {
  request: IBossRequest;
  bossName: string;
}
