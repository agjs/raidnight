// Step 1: when the raid is. The date picker opens here, and its footer confirms the time.
import { Button } from "@/components/ui/Button/index";
import { DateTimeField } from "@/components/ui/DateTimeFields/index";
import { Icon } from "@/components/ui/Icon/index";

import { SECTION_TITLES } from "@/features/lead/components/Organize/Organize.constants";
import { WhenContext } from "@/features/lead/components/Organize/When/When.context";
import { useWhenFooter } from "@/features/lead/components/Organize/WhenFooter/WhenFooter.hooks";
import { OrganizeSection } from "@/features/lead/components/OrganizeSection/index";
import { useOrganizeWhen } from "@/features/lead/components/OrganizeWhen/OrganizeWhen.hooks";
import type {
  IOrganizeWhenFooterProps,
  IOrganizeWhenProps
} from "@/features/lead/components/OrganizeWhen/OrganizeWhen.types";

function WhenFooter({ close }: IOrganizeWhenFooterProps) {
  const view = useWhenFooter(close);

  if (view === null) {
    return null;
  }

  return (
    <>
      <span>{view.note}</span>
      <Button size='small' disabled={view.isDisabled} onClick={view.onConfirm}>
        <Icon name='tick' />
        {view.confirmLabel}
      </Button>
    </>
  );
}

// A stable function, so the picker is not handed a new footer on every render.
function renderWhenFooter(close: () => void) {
  return <WhenFooter close={close} />;
}

export function OrganizeWhen(props: IOrganizeWhenProps) {
  const view = useOrganizeWhen(props);

  return (
    <OrganizeSection
      n={1}
      title={SECTION_TITLES.when}
      state={view.state}
      how={view.how}
    >
      {view.showPicker && (
        <WhenContext.Provider value={view.footer}>
          <DateTimeField
            variant='button'
            align='end'
            value={view.value}
            onChange={view.onChange}
            onClose={view.onClosePicker}
            footer={renderWhenFooter}
          />
        </WhenContext.Provider>
      )}
    </OrganizeSection>
  );
}

export default OrganizeWhen;
