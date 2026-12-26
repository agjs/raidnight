import type { InviteExpiry } from "@/features/lead/Lead.types";
import {
  COPY,
  EXPIRY_CHOICES,
  EXPIRY_DATE_FORMAT
} from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.constants";
import type { ISettingsExpiryOptionView } from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.types";

/** The line under the link: when it expires, or that it does not. */
export function describeExpiry(expiresAt: string | null): string {
  if (expiresAt === null) {
    return COPY.noExpiry;
  }

  const date = new Date(expiresAt).toLocaleDateString(
    EXPIRY_DATE_FORMAT.locale,
    EXPIRY_DATE_FORMAT.options
  );

  return `${COPY.expires} ${date}`;
}

/** The expiry choices with the current one marked; choosing one calls `choose` with its value. */
export function buildExpiryOptions(
  selected: InviteExpiry,
  choose: (value: InviteExpiry) => void
): ISettingsExpiryOptionView[] {
  return EXPIRY_CHOICES.map((choice) => {
    const isSelected = selected === choice.value;

    return {
      value: choice.value,
      label: choice.label,
      selected: isSelected,
      icon: isSelected ? "tick" : "calendar",
      onSelect: () => {
        choose(choice.value);
      }
    };
  });
}
