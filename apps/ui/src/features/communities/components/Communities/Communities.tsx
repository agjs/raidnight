// Communities: the ones you are in, starting one, and the list of communities you can ask to join.
import { PageHero } from "@/components/core/PageHero/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Search, SearchInput } from "@/components/ui/Search/index";
import { SectionCount, SectionTitle } from "@/components/ui/SectionTitle/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import {
  COMMUNITIES_COPY,
  COMMUNITIES_ICONS
} from "@/features/communities/components/Communities/Communities.constants";
import { useCommunitiesPage } from "@/features/communities/components/Communities/Communities.hooks";
import type { ICommunitiesPageView } from "@/features/communities/components/Communities/Communities.types";
import { CommunityReview } from "@/features/communities/components/CommunityReview/index";
import { CommunityTable } from "@/features/communities/components/CommunityTable/index";
import { StartCommunity } from "@/features/communities/components/StartCommunity/index";

function CommunitiesToolbar({ view }: { view: ICommunitiesPageView }) {
  return (
    <Toolbar>
      <SectionTitle flush>
        {COMMUNITIES_COPY.allCommunities}{" "}
        <SectionCount>{view.totalCount}</SectionCount>
      </SectionTitle>
      <ToolbarTools>
        <Button variant='steel' size='small' onClick={view.onStart}>
          <Icon name={COMMUNITIES_ICONS.plus} />
          {COMMUNITIES_COPY.startCommunity}
        </Button>
      </ToolbarTools>
    </Toolbar>
  );
}

function CommunitySearch({ view }: { view: ICommunitiesPageView }) {
  return (
    <div className='mt-0 mb-4 max-w-[360px]'>
      <Search compact>
        <Icon name={COMMUNITIES_ICONS.search} />
        <SearchInput
          compact
          type='search'
          value={view.query}
          placeholder={COMMUNITIES_COPY.searchPlaceholder}
          aria-label={COMMUNITIES_COPY.searchLabel}
          onChange={view.onQueryChange}
        />
      </Search>
    </div>
  );
}

function CommunityListBody({ view }: { view: ICommunitiesPageView }) {
  if (view.list.kind === "none") {
    return (
      <div className='mx-0 mt-1 mb-10 max-w-[560px] text-left [&_b]:block [&_b]:text-[19px] [&_b]:font-bold [&_b]:tracking-[-0.01em] [&_b]:text-fg [&_p]:mx-0 [&_p]:mt-1.5 [&_p]:mb-0 [&_p]:text-[14.5px] [&_p]:leading-[1.55] [&_p]:text-muted'>
        <b>{COMMUNITIES_COPY.quietTitle}</b>
        <p>{COMMUNITIES_COPY.quietBody}</p>
      </div>
    );
  }

  if (view.list.shownRows.length === 0) {
    return <p className='text-dim'>{COMMUNITIES_COPY.noMatch}</p>;
  }

  return (
    <CommunityTable rows={view.list.shownRows} onOpenRow={view.onOpenRow} />
  );
}

function Communities() {
  const view = useCommunitiesPage();

  if (view === null) {
    return null;
  }

  return (
    <>
      <PageHero art='communities-camps'>
        <Cap gap='sm'>{COMMUNITIES_COPY.raidNight}</Cap>
        <h1>{COMMUNITIES_COPY.heading}</h1>
        <p>{COMMUNITIES_COPY.intro}</p>
      </PageHero>
      {view.isPlatformOwner && <CommunityReview />}
      <CommunitiesToolbar view={view} />
      {view.list.kind === "list" && <CommunitySearch view={view} />}
      <CommunityListBody view={view} />
      {view.starting && <StartCommunity onClose={view.onCloseStart} />}
    </>
  );
}

export default Communities;
