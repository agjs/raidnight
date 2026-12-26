/**
 * Your raids, in three parts: the next ones, your record, and the past ones with the reasons you were in or out.
 */
import { Cap } from "@/components/ui/Cap/index";
import { Row, RowName, RowText } from "@/components/ui/Row/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/Table/index";

import { Facts } from "@/features/you/components/Facts/index";
import { NextRaid } from "@/features/you/components/NextRaid/index";
import { WhyDialog } from "@/features/you/components/WhyDialog/index";
import { COPY } from "@/features/you/components/YourRaids/YourRaids.constants";
import { useYourRaids } from "@/features/you/components/YourRaids/YourRaids.hooks";
import type { IYourRaidsView } from "@/features/you/components/YourRaids/YourRaids.types";

const CAP_NOTE = "ml-2 text-dim tracking-[.08em] font-bold";

export function YourRaidsView({ view }: { view: IYourRaidsView }) {
  const decisionsItems = view.decisions.map((d) => (
    <Row key={d.id} onClick={d.onOpen}>
      <RowText>
        <RowName>{d.title}</RowName>
      </RowText>
      <span className='ml-auto flex-none text-right text-dim'>{COPY.why}</span>
    </Row>
  ));

  const pastRowsItems = view.pastRows.map((row) => (
    <TableRow key={row.key}>
      <TableCell>{row.date}</TableCell>
      <TableCell>{row.raidName}</TableCell>
      <TableCell>{row.outcome}</TableCell>
    </TableRow>
  ));

  const nextRaidsItems = view.nextRaids.map((item) => (
    <NextRaid key={item.raid.id} item={item} />
  ));

  return (
    <>
      <Cap as='h3' gap='md' lead='section'>
        {COPY.next}
      </Cap>
      {view.hasNoRaids && <p className='m-0 mb-1 text-dim'>{COPY.noRaidYet}</p>}
      {nextRaidsItems}
      <Cap as='h3' gap='md' lead='section'>
        {COPY.record} <span className={CAP_NOTE}>{COPY.recordNote}</span>
      </Cap>
      <Facts page={view.page} />
      {view.hasPast && (
        <>
          <Cap as='h3' gap='md' lead='section'>
            {COPY.pastRaids}
          </Cap>
          <div className='overflow-x-auto'>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{COPY.dateHeading}</TableHeaderCell>
                  <TableHeaderCell>{COPY.raidHeading}</TableHeaderCell>
                  <TableHeaderCell>{COPY.outcomeHeading}</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>{pastRowsItems}</TableBody>
            </Table>
          </div>
        </>
      )}
      {view.hasDecisions && (
        <>
          <Cap as='h3' gap='md' lead='section'>
            {COPY.whyHeading}
          </Cap>
          {decisionsItems}
        </>
      )}
      {view.openDecision !== null && (
        <WhyDialog
          decision={view.openDecision}
          onClose={view.onCloseDecision}
        />
      )}
    </>
  );
}

export function YourRaids() {
  const view = useYourRaids();

  if (view === null) {
    return null;
  }

  return <YourRaidsView view={view} />;
}

export default YourRaids;
