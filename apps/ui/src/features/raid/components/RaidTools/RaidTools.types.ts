export interface IRaidToolsProps {
  raidId: string;
  canOrganize: boolean;
  onOpenAddon: () => void;
  /** Copies the invite link that opens this raid. Null for everyone who does not have the community's invite. */
  onCopyInvite: (() => void) | null;
  /** Opens the drawer that ends the raid. Null unless it has started, is not ended, and the viewer leads it. */
  onEnd: (() => void) | null;
}
