/** Whether an invite code still works, and the community it leads to. */
export interface IInviteCheck {
  valid: boolean;
  reason?: "invalid" | "expired" | null;
  community?: {
    name: string;
    slug: string;
    crest?: string;
    members?: number;
    about?: string | null;
  } | null;
}

/**
 * What proves an invitation: the community's invite code, or the link of one of its open raids (with the community
 * the link named, when it named one).
 */
export type InvitationProof =
  { code: string } | { raidId: string; slug: string | null };
