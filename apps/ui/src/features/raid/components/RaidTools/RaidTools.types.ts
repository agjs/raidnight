export interface IRaidToolsProps {
  raidId: string;
  canOrganize: boolean;
  /** Opens the addon's drawer. Null for a member who does not lead or help. */
  onOpenAddon: (() => void) | null;
  /** Copies the raid's own link, which invites while the raid is open. Null once the raid is over or cancelled. */
  onCopyLink: (() => void) | null;
  /** Opens the leader's drawer for this raid: its time, sign-ups, readiness and its end. */
  onRun: (() => void) | null;
  /** Opens the drawer that ends the raid. Null unless it has started, is not ended, and the viewer leads it. */
  onEnd: (() => void) | null;
}
