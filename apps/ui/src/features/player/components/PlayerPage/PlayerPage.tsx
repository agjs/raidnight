// A player's profile as the rest of the community sees it. Your own shows the way to edit it.
import { ArmoryLink } from "@/components/core/ArmoryLink/index";
import { Loading } from "@/components/core/Loading/index";
import { Lost } from "@/components/core/Lost/index";
import { ProfileBody } from "@/components/core/ProfileBody/index";
import { ProfileHead } from "@/components/core/ProfileHead/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { LeaderPanel } from "@/features/player/components/LeaderPanel/index";
import {
  PLAYER_PAGE_COPY,
  PLAYER_PAGE_ICONS,
  PLAYER_PAGE_PATHS
} from "@/features/player/components/PlayerPage/PlayerPage.constants";
import { usePlayerPage } from "@/features/player/components/PlayerPage/PlayerPage.hooks";
import type {
  IPlayerFoundView,
  IPlayerMissingView
} from "@/features/player/components/PlayerPage/PlayerPage.types";
import { missingLine } from "@/features/player/components/PlayerPage/PlayerPage.utils";

function MissingPlayer({ view }: { view: IPlayerMissingView }) {
  return (
    <Lost
      title={PLAYER_PAGE_COPY.notHere}
      line={missingLine(view.communityName)}
    >
      <LinkButton to={PLAYER_PAGE_PATHS.roster}>
        <Icon name={PLAYER_PAGE_ICONS.roster} />
        {PLAYER_PAGE_COPY.roster}
      </LinkButton>
    </Lost>
  );
}

function ProfileTools({ view }: { view: IPlayerFoundView }) {
  return (
    <>
      <ArmoryLink profile={view.profile} />
      {view.isYou && (
        <LinkButton size='small' to={PLAYER_PAGE_PATHS.editProfile}>
          <Icon name={PLAYER_PAGE_ICONS.edit} />
          {PLAYER_PAGE_COPY.editProfile}
        </LinkButton>
      )}
    </>
  );
}

function FoundPlayer({ view }: { view: IPlayerFoundView }) {
  return (
    <div>
      <ProfileHead
        profile={view.profile}
        tools={<ProfileTools view={view} />}
      />
      <ProfileBody profile={view.profile} community={view.communityName} full />
      {view.canLead && (
        <div>
          <LeaderPanel characterId={view.profile.characterId} />
          <Loading />
        </div>
      )}
    </div>
  );
}

function PlayerPage() {
  const view = usePlayerPage();

  if (view === null) {
    return null;
  }

  if (view.kind === "missing") {
    return <MissingPlayer view={view} />;
  }

  return <FoundPlayer view={view} />;
}

export default PlayerPage;
