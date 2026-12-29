export interface IRaidToolsProps {
  raidId: string;
  canOrganize: boolean;
  /** Opens the addon's drawer. Null for a member who does not lead or help. */
  onOpenAddon: (() => void) | null;
  /** Copies the raid's own link, which invites while the raid is open. Null once the raid is over or cancelled. */
  onCopyLink: (() => void) | null;
  /** Opens the drawer that sets the gear this raid asks for. Null unless the viewer leads a raid that is not over. */
  onGear: (() => void) | null;
  /** Opens the drawer that ends the raid. Null unless it has started, is not ended, and the viewer leads it. */
  onEnd: (() => void) | null;
}
