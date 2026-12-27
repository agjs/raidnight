export interface IRaidToolsProps {
  raidId: string;
  canOrganize: boolean;
  onOpenAddon: () => void;
  /** Copies the invite link that opens this raid. Null for everyone who does not have the community's invite. */
  onCopyInvite: (() => void) | null;
}
