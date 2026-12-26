// The rules form: the save bar, then the cards. Community and invite link show for admins only.
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";
import { Sub } from "@/components/ui/Sub/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { SettingsCommunity } from "@/features/lead/components/SettingsCommunity/index";
import { COPY } from "@/features/lead/components/SettingsForm/SettingsForm.constants";
import { useSettingsForm } from "@/features/lead/components/SettingsForm/SettingsForm.hooks";
import type {
  ISettingsFormProps,
  ISettingsFormViewProps
} from "@/features/lead/components/SettingsForm/SettingsForm.types";
import { SettingsInviteLink } from "@/features/lead/components/SettingsInviteLink/index";
import { SettingsLineUps } from "@/features/lead/components/SettingsLineUps/index";
import { SettingsRuleCard } from "@/features/lead/components/SettingsRuleCard/index";
import { SettingsStaff } from "@/features/lead/components/SettingsStaff/index";

// .set-cols: two columns on a wide screen, one narrow column below
const SET_COLS =
  "max-[1039px]:max-w-[720px] min-[1040px]:columns-2 min-[1040px]:gap-x-6 min-[1040px]:[&>*]:break-inside-avoid";

export function SettingsFormView({ view }: ISettingsFormViewProps) {
  return (
    <div className='max-w-none'>
      <Toolbar sticky>
        <SectionTitle flush>{view.title}</SectionTitle>
        <ToolbarTools>
          <Button
            size='small'
            disabled={view.isSaveDisabled}
            onClick={view.onSave}
          >
            <Icon name='tick' />
            {view.saveLabel}
          </Button>
        </ToolbarTools>
      </Toolbar>
      <div className='mb-5 max-w-[720px]'>
        <Sub>{view.intro}</Sub>
      </div>

      {/* two columns on a wide screen: the community itself on the left, the rules on the right */}
      <div className={SET_COLS}>
        {view.isAdmin && <SettingsCommunity />}
        {view.isAdmin && <SettingsInviteLink />}
        <SettingsLineUps rows={view.lineUps} />
        <SettingsRuleCard title={COPY.fairness} rows={view.fairness} />
        <SettingsRuleCard title={COPY.offers} rows={view.offers} />
        <SettingsStaff admin={view.isAdmin} />
      </div>
    </div>
  );
}

export function SettingsForm({ initial }: ISettingsFormProps) {
  const view = useSettingsForm(initial);

  return <SettingsFormView view={view} />;
}

export default SettingsForm;
