/*
 * The community's ended raids under the raid week, newest first. Each opens that raid's page as it was left: the
 * final line-up, everyone's reserves, who got what and who came.
 */
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowLink, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/PastRaids/PastRaids.constants";
import { usePastRaidsView } from "@/features/raid/components/PastRaids/PastRaids.hooks";

export function PastRaids() {
  const view = usePastRaidsView();

  if (view === null) {
    return null;
  }

  const rows = view.rows.map((row) => (
    <RowLink key={row.key} to={row.to}>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>{row.meta}</RowMeta>
      </RowText>
      {row.mine !== null && (
        <span className='ml-auto flex-none text-right text-[13.5px] text-dim'>
          {row.mine}
        </span>
      )}
      <Icon name='chevron' size={15} tone='dim' />
    </RowLink>
  ));

  return (
    <section className='mt-9' aria-labelledby='past-raids-title'>
      <Cap as='h3' gap='xs' id='past-raids-title'>
        {COPY.title}
      </Cap>
      <div>{rows}</div>
      {view.hasMore && (
        <div className='mt-2'>
          <Button variant='quiet' size='small' onClick={view.onMore}>
            {COPY.more}
          </Button>
        </div>
      )}
    </section>
  );
}

export default PastRaids;
