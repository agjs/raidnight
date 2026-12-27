// "Copy invite link": the way a community gets its players. Only admins have the link, so others see nothing.
import { COPY_INVITE_DEFAULTS } from "@/components/core/CopyInvite/CopyInvite.constants";
import { useCopyInvite } from "@/components/core/CopyInvite/CopyInvite.hooks";
import type {
  ICopyInviteButtonProps,
  ICopyInviteProps
} from "@/components/core/CopyInvite/CopyInvite.types";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

export function CopyInvite({
  variant = COPY_INVITE_DEFAULTS.variant,
  label = COPY_INVITE_DEFAULTS.label,
  raidId
}: ICopyInviteProps) {
  const { visible, copy } = useCopyInvite(raidId);

  if (!visible) {
    return null;
  }

  return <CopyInviteButton variant={variant} label={label} onCopy={copy} />;
}

/** The button itself, without the admin check, so it can be shown on its own. */
export function CopyInviteButton({
  variant,
  label,
  onCopy
}: ICopyInviteButtonProps) {
  return (
    <Button variant={variant} size='small' onClick={onCopy}>
      <Icon name='copy' />
      {label}
    </Button>
  );
}

export default CopyInvite;
