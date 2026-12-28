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
