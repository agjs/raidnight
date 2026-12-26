import type { CommunityRole } from "@/lib/community/Community.types";
import { formatInt } from "@/lib/format/format";

import {
  LEADER_COPY,
  LEADER_PICKS,
  LEADER_ROLES
} from "@/features/player/components/LeaderPanel/LeaderPanel.constants";
import type {
  ILeaderInput,
  ILeaderPickOptionView,
  ILeaderRoleOptionView,
  ILeaderRolesView,
  ILeaderStatsView
} from "@/features/player/components/LeaderPanel/LeaderPanel.types";

/** The standing a leader's pin overrides, or the numbers' own standing when there is no pin. */
export function standingText(
  pin: "in" | "out" | null,
  standing: string
): string {
  if (pin === "in") {
    return LEADER_COPY.pinAlwaysCore;
  }

  if (pin === "out") {
    return LEADER_COPY.pinLeftOut;
  }

  return standing;
}

export function buildStats(member: ILeaderInput): ILeaderStatsView {
  return {
    standing: standingText(member.pin, member.standing),
    attended: member.of === 0 ? null : member.attended,
    of: member.of,
    noShows: member.noShows,
    noShowsClass: member.noShows > 0 ? "text-bad" : "text-fg",
    benched: member.benched,
    gearText: member.gear === 0 ? LEADER_COPY.noValue : formatInt(member.gear)
  };
}

/** Your own role and the owner's are not changed from here, and neither is removed. */
export function isFixedMember(member: ILeaderInput): boolean {
  return member.you === true || member.owner === true;
}

export function fixedRoleNote(member: ILeaderInput): string {
  if (member.owner !== true) {
    return LEADER_COPY.roleFixedSelf;
  }

  if (member.you === true) {
    return LEADER_COPY.roleOwnSelf;
  }

  return `${member.name} started this community and stays its admin.`;
}

export function roleToast(name: string, role: CommunityRole): string {
  return `${name} is now a ${role.toLowerCase()}.`;
}

export function pickToast(name: string, label: string): string {
  return `${name}: ${label.toLowerCase()}.`;
}

export function removedToast(name: string, droppedFrom: number): string {
  const noun = droppedFrom === 1 ? "raid" : "raids";

  return `${name} removed. Left ${String(droppedFrom)} upcoming ${noun}.`;
}

export function removeTitle(name: string): string {
  return `Remove ${name} from the community?`;
}

export function buildRoles(
  member: ILeaderInput,
  onSelectRole: (role: CommunityRole) => void
): ILeaderRolesView {
  const fixed = isFixedMember(member);
  const options: ILeaderRoleOptionView[] = LEADER_ROLES.map((role) => ({
    id: role.id,
    icon: role.icon,
    hint: role.hint,
    checked: member.role === role.id,
    onSelect: () => {
      if (member.role !== role.id) {
        onSelectRole(role.id);
      }
    }
  }));

  return { note: fixed ? fixedRoleNote(member) : null, options };
}

export function buildPicks(
  member: ILeaderInput,
  onSelectPick: (pin: "in" | "out" | null, label: string) => void
): ILeaderPickOptionView[] {
  return LEADER_PICKS.map((pick) => ({
    key: pick.label,
    icon: pick.icon,
    label: pick.label,
    hint: pick.hint,
    checked: member.pin === pick.pin,
    onSelect: () => {
      if (member.pin !== pick.pin) {
        onSelectPick(pick.pin, pick.label);
      }
    }
  }));
}
