/** One action in the panel beside a raid: an icon, what it does and a line about it. */
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import { useRaidSideMenuRow } from "@/features/raid/components/RaidSideMenuRow/RaidSideMenuRow.hooks";
import type { IRaidSideMenuRowProps } from "@/features/raid/components/RaidSideMenuRow/RaidSideMenuRow.types";

export function RaidSideMenuRow(props: IRaidSideMenuRowProps) {
  const { label, hint, onClick } = useRaidSideMenuRow(props);

  return (
    <Row onClick={onClick}>
      <RowText>
        <RowName>{label}</RowName>
        <RowMeta>{hint}</RowMeta>
      </RowText>
      <Icon name='chevron' size={15} tone='dim' />
    </Row>
  );
}

export default RaidSideMenuRow;
