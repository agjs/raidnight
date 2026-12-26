import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useMembers } from "@/lib/community/Community.queries";
import type { CommunityRole } from "@/lib/community/Community.types";
import { permissionsOf } from "@/lib/community/permissions";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import {
  useRemoveUserMutation,
  useSetMemberPinnedMutation,
  useSetMemberRoleMutation
} from "@/features/player/Player.mutations";
import { LEADER_PATHS } from "@/features/player/components/LeaderPanel/LeaderPanel.constants";
import type {
  ILeaderPanelView,
  ILeaderRemoveView
} from "@/features/player/components/LeaderPanel/LeaderPanel.types";
import {
  buildPicks,
  buildRoles,
  buildStats,
  isFixedMember,
  pickToast,
  removedToast,
  roleToast
} from "@/features/player/components/LeaderPanel/LeaderPanel.utils";

/** The leader's panel under one player's profile. Null when the player is not in the member list. */
export function useLeaderPanel(characterId: string): ILeaderPanelView | null {
  const { data: members } = useMembers();
  const { data: session } = useSession();
  const setRole = useSetMemberRoleMutation();
  const setPinned = useSetMemberPinnedMutation();
  const remove = useRemoveUserMutation();
  const [removing, setRemoving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const can = permissionsOf(session);
  const found = members?.find((x) => x.id === characterId);

  if (found === undefined) {
    return null;
  }

  const member = found;
  const fixed = isFixedMember(member);
  const canRemove = can.changeRoles && !fixed;

  const selectRole = (role: CommunityRole) => {
    setRole.mutate([found.id, role], {
      onSuccess: () => {
        toast(roleToast(member.name, role));
      }
    });
  };

  const selectPick = (pin: "in" | "out" | null, label: string) => {
    setPinned.mutate([found.id, pin], {
      onSuccess: () => {
        toast(pickToast(member.name, label));
      }
    });
  };

  const confirmRemove = () => {
    remove.mutate([found.userId], {
      onSuccess: (res) => {
        toast(removedToast(member.name, res.droppedFrom));
        void navigate(LEADER_PATHS.players);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const removeView: ILeaderRemoveView | null = removing
    ? {
        name: member.name,
        isRemoving: remove.isPending,
        onConfirm: confirmRemove,
        onClose: () => {
          setRemoving(false);
        }
      }
    : null;

  return {
    name: member.name,
    stats: buildStats(member),
    roles: can.changeRoles ? buildRoles(member, selectRole) : null,
    picks: can.pin ? buildPicks(member, selectPick) : null,
    canRemove,
    removing: removeView,
    onOpenRemove: () => {
      setRemoving(true);
    }
  };
}
