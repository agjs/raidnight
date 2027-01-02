export interface IRaidToolsProps {
  /** Opens the addon's drawer. Null for a member who does not lead or help. */
  onOpenAddon: (() => void) | null;
  /** Copies the raid's own link, which invites while the raid is open. Null once the raid is over or cancelled. */
  onCopyLink: (() => void) | null;
  /** Opens the leader's drawer for this raid: its time, sign-ups, readiness and its end. */
  onRun: (() => void) | null;
  /** Opens the drawer that asks the community for players. Null unless the raid is ahead, misses some, and the viewer leads it. */
  onCall: (() => void) | null;
  /** Opens the drawer that makes two teams of the raid. Null unless it is ahead, has one team, and the viewer leads it. */
  onSplit: (() => void) | null;
  /** Opens the drawer that plans the raid's next night. Null unless it was played, has bosses left, and the viewer leads it. */
  onContinue: (() => void) | null;
  /** Opens the drawer that ends the raid. Null unless it has started, is not ended, and the viewer leads it. */
  onEnd: (() => void) | null;
}
