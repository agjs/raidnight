import type {
  IRaidSideRequest,
  IRaidSideRequestsProps
} from "@/features/raid/components/RaidSideRequests/RaidSideRequests.types";

export function useRaidSideRequests({
  requests,
  plan
}: IRaidSideRequestsProps): IRaidSideRequest[] {
  return requests.map((request) => ({
    request,
    bossName: plan.bosses[request.bossIndex]?.name ?? ""
  }));
}
