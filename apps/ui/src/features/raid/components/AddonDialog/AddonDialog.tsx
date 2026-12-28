/**
 * The in-game addon, for the people who run the raid: copy the plan into the game before the raid, paste the
 * addon's report back after it. A report is read first and saved only when the leader has seen what it changes.
 */
import { ADDON_URL } from "@/lib/addon/Addon.constants";

import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Field, Textarea } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/AddonDialog/AddonDialog.constants";
import {
  useAddonPlanCopy,
  useAddonReport
} from "@/features/raid/components/AddonDialog/AddonDialog.hooks";
import type { IAddonDialogProps } from "@/features/raid/components/AddonDialog/AddonDialog.types";
import { AddonPreview } from "@/features/raid/components/AddonPreview/index";

export function AddonDialog(props: IAddonDialogProps) {
  const { raid, started, onClose } = props;
  const { isCopying, onCopy } = useAddonPlanCopy(raid.id);
  const report = useAddonReport(props);

  return (
    <Dialog labelledBy='addon-title' onClose={onClose}>
      <h2 id='addon-title' className='mt-0 mb-1.5 flex-none pr-9 text-[24px]'>
        {COPY.title}
      </h2>
      <p className='mt-0 mb-2 flex-none text-[16px] leading-[1.6] text-fg-soft'>
        {raid.name}
        {COPY.subtitle}
      </p>
      <p className='mt-0 mb-[18px] flex-none'>
        <LinkButton
          variant='link'
          href={ADDON_URL}
          target='_blank'
          rel='noreferrer'
        >
          {COPY.get}
          <Icon name='open' size={14} />
        </LinkButton>
      </p>

      <div className='flex-none'>
        <Cap as='h3' gap='md' lead='always'>
          {COPY.before}
        </Cap>
      </div>
      <p className='flex-none leading-[1.6] text-fg-soft'>
        {COPY.copyIntro} <b>{COPY.planCommand}</b> {COPY.copyOutro}
      </p>
      <div className='flex-none'>
        <Button
          variant='steel'
          size='small'
          disabled={isCopying}
          onClick={onCopy}
        >
          <Icon name='copy' />
          {COPY.copyButton}
        </Button>
      </div>

      <div className='flex-none'>
        <Cap as='h3' gap='md' lead='always'>
          {COPY.after}
        </Cap>
      </div>
      {started ? (
        <>
          <p className='flex-none leading-[1.6] text-fg-soft'>
            {COPY.reportIntro} <b>{COPY.reportCommand}</b>
            {COPY.reportOutro}
          </p>
          <div className='flex-none'>
            <Field>
              <span className='absolute h-px w-px overflow-hidden whitespace-nowrap [clip:rect(0_0_0_0)]'>
                {COPY.reportLabel}
              </span>
              <Textarea
                rows={4}
                value={report.text}
                placeholder={COPY.reportPlaceholder}
                spellCheck={false}
                onChange={report.onTextChange}
              />
            </Field>
          </div>
          {report.errorMessage !== null && (
            <p className='flex-none leading-[1.6] text-bad' role='alert'>
              {report.errorMessage}
            </p>
          )}
          {report.preview !== null && <AddonPreview view={report.preview} />}
        </>
      ) : (
        <p className='flex-none leading-[1.6] text-fg-soft'>
          {COPY.notStarted}
        </p>
      )}

      <DrawerFoot>
        {report.isReadShown && (
          <Button disabled={report.isReadDisabled} onClick={report.onRead}>
            <Icon name='search' />
            {COPY.read}
          </Button>
        )}
        {report.isSaveShown && (
          <Button disabled={report.isSaveDisabled} onClick={report.onSave}>
            <Icon name='tick' />
            {COPY.save}
          </Button>
        )}
        <Button variant='steel' onClick={onClose}>
          <Icon name='close' />
          {COPY.close}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default AddonDialog;
