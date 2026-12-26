// Step 3: who is ready. Each signed-up player with their picture, class and role, and what is still missing.
import type { ClassName, RaidRole } from "@/lib/game/Game.types";

import { Frame } from "@/components/ui/Frame/index";
import { RowBox } from "@/components/ui/Row/index";

import { SECTION_TITLES } from "@/features/lead/components/Organize/Organize.constants";
import { ORG_READY } from "@/features/lead/components/OrganizeReady/OrganizeReady.constants";
import { useOrganizeReady } from "@/features/lead/components/OrganizeReady/OrganizeReady.hooks";
import type {
  IOrganizeReadyProps,
  IOrganizeReadyRowListProps
} from "@/features/lead/components/OrganizeReady/OrganizeReady.types";
import { OrganizeSection } from "@/features/lead/components/OrganizeSection/index";

function ReadyFrame({
  name,
  cls,
  role
}: {
  name: string;
  cls: ClassName | null;
  role: RaidRole | null;
}) {
  if (cls === null || role === null) {
    return null;
  }

  return <Frame name={name} cls={cls} role={role} />;
}

function ReadyRowList({ rows }: IOrganizeReadyRowListProps) {
  return rows.map((row) => (
    <RowBox key={row.key}>
      <ReadyFrame name={row.name} cls={row.cls} role={row.role} />
      <span className='block min-w-0 flex-1 text-[13.5px] text-fg-soft'>
        {row.flags}
      </span>
    </RowBox>
  ));
}

export function OrganizeReady(props: IOrganizeReadyProps) {
  const view = useOrganizeReady(props);

  return (
    <>
      <OrganizeSection
        n={3}
        title={SECTION_TITLES.ready}
        state={view.state}
        how={view.how}
      />
      {view.hasRows && (
        <div className={ORG_READY}>
          <ReadyRowList rows={view.rows} />
        </div>
      )}
    </>
  );
}

export default OrganizeReady;
