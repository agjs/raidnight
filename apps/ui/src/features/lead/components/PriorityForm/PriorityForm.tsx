// The priorities form: the presets, the factor steppers, a saved preset of your own, and a preview of who comes in.
import { cn } from "@/lib/classnames/cn";

import { GearStepPick } from "@/components/core/GearStepPick/index";
import { RaidSwitch } from "@/components/core/RaidSwitch/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Field, FieldGroup, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowBox, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";
import { Tile, TileBox } from "@/components/ui/Tile/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import {
  COPY,
  INTRO_STYLE,
  MINIMUMS_HEADING_STYLE
} from "@/features/lead/components/PriorityForm/PriorityForm.constants";
import { usePriorityForm } from "@/features/lead/components/PriorityForm/PriorityForm.hooks";
import type {
  IFactorListProps,
  IFactorView,
  IPresetActionsView,
  IPresetListProps,
  IPresetView,
  IPriorityFormProps,
  IPriorityFormViewProps,
  IResultView
} from "@/features/lead/components/PriorityForm/PriorityForm.types";
import { SavePresetDialog } from "@/features/lead/components/SavePresetDialog/index";

// .preset-top, .badge and the rest are the parts of a preset tile
const PRESET_TOP =
  "flex items-center gap-[9px] [&_.ico]:size-[17px] [&_.ico]:text-brass";
const PRESET_NAME = "text-[15.5px] text-fg";
const PRESET_ABOUT = "text-[13px] leading-[1.45] text-muted";
const BADGE =
  "inline-flex items-center gap-[5px] ml-auto px-[9px] py-0.5 rounded-full bg-card-raised text-[12px] font-bold text-fg [&_.ico]:size-3";
const PRESETS =
  "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5 mt-4 mb-3 max-[700px]:grid-cols-1";
const PRESET_ACTS = "flex flex-wrap gap-2 min-h-8 mt-0 mb-7";
const TWO_COL =
  "grid gap-x-12 gap-y-9 items-start grid-cols-[minmax(0,1fr)_300px] max-[700px]:grid-cols-1";
const BOX =
  "mb-[22px] text-muted leading-[1.5] [&>:first-child]:mt-0 [&>:last-child]:mb-0";
const STACK = "flex flex-col gap-2";
// .lw: the value between the step buttons
const LW = "min-w-[90px] text-center text-[20px] font-normal text-fg";
// .result: the outcome
const RESULT_ROW =
  "flex items-baseline justify-between mt-3.5 mb-1 first-of-type:mt-0";
const RESULT_COUNT = "text-[22px] tracking-[-.03em] text-fg";
const MARK =
  "inline-flex items-center gap-[7px] text-[13px] text-muted whitespace-nowrap before:content-[''] before:w-[7px] before:h-[7px] before:rounded-full before:bg-warn";
const CARD_TEXT = "m-0 text-[14px] leading-[1.5] text-fg-soft";
const CARD_FOOT =
  "mt-3 mb-3.5 pt-3 border-t border-hairline text-[12.5px] leading-[1.45] text-dim";

function PresetButton({ preset }: { preset: IPresetView }) {
  return (
    <Tile
      variant='preset'
      on={preset.isOn}
      aria-pressed={preset.isOn}
      onClick={preset.onPick}
    >
      <span className={PRESET_TOP}>
        <Icon name={preset.icon} />
        <b className={PRESET_NAME}>{preset.name}</b>
        {preset.isDefault && <span className={BADGE}>{COPY.defaultBadge}</span>}
      </span>
      <small className={PRESET_ABOUT}>{preset.about}</small>
    </Tile>
  );
}

function PresetActions({ actions }: { actions: IPresetActionsView }) {
  if (!actions.hasCurrent) {
    return (
      <Button size='small' onClick={actions.onSaveAsPreset}>
        <Icon name='plus' />
        {COPY.saveAsPreset}
      </Button>
    );
  }

  return (
    <>
      {actions.canMakeDefault && (
        <Button variant='steel' size='small' onClick={actions.onMakeDefault}>
          <Icon name='star' />
          {actions.makeDefaultLabel}
        </Button>
      )}
      {actions.canDelete && (
        <Button variant='steel' size='small' onClick={actions.onDelete}>
          <Icon name='close' />
          {actions.deleteLabel}
        </Button>
      )}
    </>
  );
}

function PresetList({ presets }: IPresetListProps) {
  return presets.map((preset) => (
    <PresetButton key={preset.key} preset={preset} />
  ));
}

function FactorList({ factors }: IFactorListProps) {
  return factors.map((factor) => (
    <FactorRow key={factor.key} factor={factor} />
  ));
}

function FactorRow({ factor }: { factor: IFactorView }) {
  return (
    <RowBox>
      <RowText>
        <RowName>{factor.label}</RowName>
        <RowMeta>{factor.about}</RowMeta>
      </RowText>
      <span className='flex-none'>
        <Cluster gap='sm'>
          <Button
            variant='steel'
            size='step'
            onClick={factor.onLess}
            aria-label={factor.lessLabel}
          >
            {COPY.minusSign}
          </Button>
          <span className={cn(LW, factor.isOff && "text-[15px] text-dim")}>
            {factor.valueText}
          </span>
          <Button
            variant='steel'
            size='step'
            onClick={factor.onMore}
            aria-label={factor.moreLabel}
          >
            {COPY.plusSign}
          </Button>
        </Cluster>
      </span>
    </RowBox>
  );
}

function ResultPanel({ result }: { result: IResultView }) {
  return (
    <div className='sticky top-5 max-[700px]:static'>
      <Card as='aside'>
        <Cap as='h3' gap='md'>
          {COPY.resultLead}
          {result.raidName}
        </Cap>
        {result.hasAnyone ? (
          <>
            <div className={RESULT_ROW}>
              <span className={cn(MARK, "before:bg-ok")}>{COPY.play}</span>
              <b className={RESULT_COUNT}>{result.comesInCount}</b>
            </div>
            <p className={CARD_TEXT}>{result.comesInText}.</p>
            <div className={RESULT_ROW}>
              <span className={cn(MARK, "before:bg-dim")}>{COPY.bench}</span>
              <b className={RESULT_COUNT}>{result.benchedCount}</b>
            </div>
            <p className={CARD_TEXT}>{result.benchedText}.</p>
            <p className={CARD_FOOT}>{result.compared}</p>
          </>
        ) : (
          <p className={CARD_TEXT}>{COPY.nobodyYet}</p>
        )}
        <Button wide onClick={result.onUse}>
          <Icon name='tick' />
          {COPY.useForRaid}
        </Button>
      </Card>
    </div>
  );
}

export function PriorityFormView({ view }: IPriorityFormViewProps) {
  return (
    <>
      <div className={TWO_COL}>
        <div className='min-w-0'>
          <SectionTitle>
            {COPY.heading}
            <RaidSwitch />
            {COPY.headingTail}
          </SectionTitle>
          <p className='text-dim' style={INTRO_STYLE}>
            {view.introText}
          </p>
          <div className={PRESETS} role='group' aria-label={COPY.presetGroup}>
            <PresetList presets={view.presets} />
            {view.isCustom && (
              <TileBox variant='preset' on>
                <span className={PRESET_TOP}>
                  <Icon name='priorities' />
                  <b className={PRESET_NAME}>{COPY.customName}</b>
                </span>
                <small className={PRESET_ABOUT}>{COPY.customAbout}</small>
              </TileBox>
            )}
          </div>
          <p className={PRESET_ACTS}>
            <PresetActions actions={view.presetActions} />
          </p>
          <Cap as='h3' gap='md' lead='section'>
            {COPY.factorsHeading}
          </Cap>
          <FactorList factors={view.factors} />
          <div style={MINIMUMS_HEADING_STYLE}>
            <Cap as='h3' gap='md' lead='section'>
              {COPY.minimumsHeading}
            </Cap>
          </div>
          <div className={BOX}>
            <div className={STACK}>
              <FieldGroup>
                {COPY.gearMinLabel}
                <GearStepPick
                  steps={view.minimums.gearSteps}
                  value={view.minimums.gearMin}
                  onChange={view.minimums.onGearMinChange}
                />
              </FieldGroup>
              <Field>
                {COPY.noShowsLabel}
                <Input
                  variant='number'
                  min={0}
                  placeholder={COPY.off}
                  value={view.minimums.noShowsText}
                  onChange={view.minimums.onNoShowsChange}
                />
              </Field>
              <Field>
                {COPY.waitLabel}
                <Input
                  variant='number'
                  min={0}
                  max={view.minimums.waitMax}
                  value={view.minimums.waitSpots}
                  onChange={view.minimums.onWaitSpotsChange}
                />
              </Field>
            </div>
          </div>
          <p className='text-dim'>{view.minimumsLine}</p>
        </div>
        <ResultPanel result={view.result} />
      </div>
      {view.isNaming && (
        <SavePresetDialog
          onClose={view.onCloseNaming}
          onSave={view.onSavePreset}
        />
      )}
    </>
  );
}

export function PriorityForm(props: IPriorityFormProps) {
  const view = usePriorityForm(props);

  return <PriorityFormView view={view} />;
}

export default PriorityForm;
