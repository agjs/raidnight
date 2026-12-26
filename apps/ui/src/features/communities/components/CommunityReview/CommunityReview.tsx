/*
 * The platform's owner: communities that asked to be public. Nothing outside a community's members sees its page
 * until it is approved here.
 */
import { Crest } from "@/components/core/Crest/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowBox, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { SectionCount, SectionTitle } from "@/components/ui/SectionTitle/index";
import { Toolbar } from "@/components/ui/Toolbar/index";

import {
  COMMUNITY_REVIEW_COPY,
  COMMUNITY_REVIEW_ICONS
} from "@/features/communities/components/CommunityReview/CommunityReview.constants";
import { useCommunityReview } from "@/features/communities/components/CommunityReview/CommunityReview.hooks";
import type { ICommunityReviewItemView } from "@/features/communities/components/CommunityReview/CommunityReview.types";

function ReviewItem({ item }: { item: ICommunityReviewItemView }) {
  return (
    <RowBox align='start'>
      <Crest crest={item.crest} size={48} />
      <RowText>
        <RowName>{item.name}</RowName>
        <RowMeta>
          {item.startedLine}
          {item.discordLabel !== null && (
            <>
              {" · "}
              <a href={item.discordHref} target='_blank' rel='noreferrer'>
                {item.discordLabel}
              </a>
            </>
          )}
        </RowMeta>
        <p className='mx-0 mt-1.5 mb-0 max-w-[70ch] text-[14px] leading-[1.5] whitespace-pre-line text-fg-soft'>
          {item.aboutText}
        </p>
      </RowText>
      <Button
        variant='quiet'
        size='small'
        disabled={item.disabled}
        onClick={item.onDecline}
      >
        <Icon name={COMMUNITY_REVIEW_ICONS.close} />
        {COMMUNITY_REVIEW_COPY.decline}
      </Button>
      <Button size='small' disabled={item.disabled} onClick={item.onApprove}>
        <Icon name={COMMUNITY_REVIEW_ICONS.tick} />
        {COMMUNITY_REVIEW_COPY.approve}
      </Button>
    </RowBox>
  );
}

export function CommunityReview() {
  const view = useCommunityReview();

  if (view === null) {
    return null;
  }

  const items = view.items.map((item) => (
    <ReviewItem key={item.id} item={item} />
  ));

  return (
    <>
      <Toolbar>
        <SectionTitle flush>
          {COMMUNITY_REVIEW_COPY.heading}{" "}
          <SectionCount>{view.count}</SectionCount>
        </SectionTitle>
      </Toolbar>
      <div className='mx-0 mt-0 mb-[34px]'>{items}</div>
    </>
  );
}

export default CommunityReview;
