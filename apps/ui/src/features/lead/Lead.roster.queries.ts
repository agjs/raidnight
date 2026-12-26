import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import type { IRosterCandidate } from "@/lib/raid/Raid.types";

import { LEAD_KEYS } from "@/features/lead/Lead.constants";
import { toRosterCandidates } from "@/features/lead/Lead.priorities.utils";
import { toJoinRequests } from "@/features/lead/Lead.roster.utils";
import type {
  IJoinRequest,
  IRemovedMember,
  IStaffMember
} from "@/features/lead/Lead.types";

export const useRosterCandidates = (raidId: string) =>
  useQuery({
    queryKey: LEAD_KEYS.candidates(raidId),
    queryFn: async (): Promise<IRosterCandidate[]> =>
      toRosterCandidates(
        await unwrap(
          apiClient.GET("/api/lead/raids/{id}/candidates", {
            params: { path: { id: raidId } }
          })
        )
      )
  });

/** Admin: removed members. Only fetched when `enabled`. */
export const useRemovedMembers = (enabled: boolean) =>
  useQuery({
    queryKey: LEAD_KEYS.removedMembers(),
    queryFn: (): Promise<IRemovedMember[]> =>
      unwrap(apiClient.GET("/api/admin/removed")),
    enabled
  });

/** Helper and up: every non-removed user with their community role. */
export const useStaff = () =>
  useQuery({
    queryKey: LEAD_KEYS.staff(),
    queryFn: (): Promise<IStaffMember[]> =>
      unwrap(apiClient.GET("/api/lead/members"))
  });

export const useJoinRequests = (enabled: boolean) =>
  useQuery({
    queryKey: LEAD_KEYS.joinRequests(),
    queryFn: async (): Promise<IJoinRequest[]> =>
      toJoinRequests(await unwrap(apiClient.GET("/api/admin/join-requests"))),
    enabled
  });
