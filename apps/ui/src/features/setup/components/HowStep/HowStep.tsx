/**
 * Step 3: how a raid week goes from here, shown as the Discord messages the player will get, in the bot's own words,
 * with the buttons under each. Then what they can write back. Nothing here is live: it is a picture of what arrives,
 * so the first real message is already familiar.
 */
import type { ReactNode } from "react";

import { Cap } from "@/components/ui/Cap/index";
import { Frame } from "@/components/ui/Frame/index";
import { Icon, type IconName } from "@/components/ui/Icon/index";

import {
  BUTTONS,
  COPY,
  EXAMPLE_DAY_LINE
} from "@/features/setup/components/HowStep/HowStep.constants";
import { useHowStep } from "@/features/setup/components/HowStep/HowStep.hooks";
import type {
  IHowStepProps,
  IHowStepView,
  IHowStepViewProps
} from "@/features/setup/components/HowStep/HowStep.types";

const LEAD = "text-[17px] leading-[1.6] text-muted";
const NOTE =
  "flex items-center gap-2.5 m-0 mt-3.5 p-0 text-[14px] leading-[1.45] text-muted bg-transparent border-0 rounded-none [&_.ico]:flex-none [&_.ico]:w-4 [&_.ico]:h-4 [&_.ico]:text-brass";
const COLS =
  "grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-y-7 gap-x-12 items-start mt-[22px] max-[860px]:grid-cols-1";
const LINE = "m-0 p-0 list-none";
const MOMENT =
  "relative flex gap-4 p-0 pb-[26px] before:content-[''] before:absolute before:top-10 before:bottom-0.5 before:left-[18px] before:w-0.5 before:bg-hairline last:before:hidden";
const CHIP =
  "relative flex-none inline-flex items-center justify-center w-[38px] h-[38px] rounded-full bg-brass text-ink [&_.ico]:w-[18px] [&_.ico]:h-[18px]";
const MOMENT_BODY = "flex-1 min-w-0";
const MOMENT_WHEN = "block text-[17px] text-fg";
const MOMENT_WHAT = "block mt-0.5 mb-3 text-[14px] leading-[1.45] text-muted";
const SIDE =
  "sticky top-5 py-[18px] px-5 bg-panel rounded-[14px] max-[860px]:static";
const YOU = "m-0 mb-[18px] p-0 pb-4 border-b border-hairline";
const YOU_LINE = "m-0 mt-2 text-[13px] text-muted";
const WHERE = "m-0 mb-2.5 text-[13.5px] leading-[1.45] text-fg-soft";
const SAY =
  "m-0 mb-1.5 py-[7px] px-3 text-[14px] text-fg bg-card-raised rounded-[14px_14px_14px_4px] w-fit";
const CMDS = "grid grid-cols-[auto_1fr] gap-y-[5px] gap-x-3 m-0 text-[13.5px]";
const CMD_T = "font-bold text-brass tabular-nums";
const CMD_D = "m-0 text-fg-soft";
const SITE =
  "flex gap-2 m-0 mt-[18px] pt-3.5 border-t border-hairline text-[13.5px] leading-[1.45] text-muted [&_.ico]:flex-none [&_.ico]:w-3.5 [&_.ico]:h-3.5 [&_.ico]:mt-[3px] [&_.ico]:text-brass";
const DM =
  "flex gap-3 py-4 px-[18px] bg-panel rounded-[14px] [box-shadow:inset_0_0_0_1px_var(--color-hairline)] [font-family:inherit] opacity-[.96] cursor-default select-none";
const DM_IMG = "flex-none w-9 h-9 rounded-full";
const DM_BODY = "flex-1 min-w-0";
const DM_WHO = "flex items-center gap-[7px]";
const DM_WHO_B = "text-[14.5px] text-fg";
const DM_WHO_SPAN =
  "p-0 text-[12px] font-medium tracking-normal text-dim bg-transparent";
const DM_WHO_EM =
  "ml-auto py-0.5 px-2 not-italic text-[10px] font-extrabold tracking-[.12em] uppercase text-brass border border-[rgba(213,185,122,.45)] rounded-full";
const DM_TEXT = "m-0 mt-[3px] text-[14.5px] leading-[1.5] text-fg-soft";
const DM_BTNS =
  "flex flex-wrap items-center gap-x-2 gap-y-1.5 mt-3 pt-2.5 border-t border-dashed border-hairline";
const DM_BTNS_SMALL = "basis-full text-[12px] text-dim";
const DM_BTN =
  "py-1 px-[11px] text-[12.5px] font-semibold text-muted bg-transparent rounded-full [box-shadow:inset_0_0_0_1px_var(--color-hairline)]";

export function HowStepView({ view }: IHowStepViewProps) {
  return (
    <div>
      <p className={LEAD}>{COPY.lead}</p>
      <p className={NOTE}>
        <Icon name='help' />
        {COPY.note}
      </p>
      <div className={COLS}>
        <ol className={LINE}>
          <Moment icon='calendar' when={COPY.weeklyWhen} what={COPY.weeklyWhat}>
            <Dm buttons={BUTTONS.weekly}>
              {COPY.weeklyIntro}
              <br />
              {view.hasDayLines ? (
                view.dayLines.map((line) => (
                  <span key={line.day}>
                    <b>{line.day}</b> {line.range}
                    <br />
                  </span>
                ))
              ) : (
                <>
                  <b>{EXAMPLE_DAY_LINE.day}</b> {EXAMPLE_DAY_LINE.range}
                  <br />
                </>
              )}
              <br />
              {COPY.weeklyQuestion}
            </Dm>
          </Moment>
          <Moment icon='raid' when={COPY.raidWhen} what={COPY.raidWhat}>
            <Dm buttons={BUTTONS.raid}>
              <b>{COPY.raidName}</b> {COPY.raidConfirmed}{" "}
              <b>
                {view.firstDay} {COPY.at} {COPY.raidTime}
              </b>
              .<br />
              {COPY.raidFitIntro}
            </Dm>
          </Moment>
          <Moment icon='loot' when={COPY.signedWhen} what={COPY.signedWhat}>
            <Dm buttons={BUTTONS.signed}>
              {COPY.signedIntro} <b>{COPY.raidName}</b>. {COPY.signedTold}{" "}
              {view.placesTold} {COPY.signedTellTail}
              <br />
              {COPY.reservesOpen}
            </Dm>
          </Moment>
          <Moment icon='users' when={COPY.lineupWhen} what={COPY.lineupWhat}>
            <Dm buttons={BUTTONS.lineup}>
              {COPY.lineupIntro} <b>{COPY.raidName}</b>.<br />
              {COPY.lineupRole} <b>{view.roleLabel}</b>
              {COPY.lineupBosses}
            </Dm>
          </Moment>
          <Moment icon='out' when={COPY.outWhen} what={COPY.outWhat}>
            <Dm buttons={BUTTONS.out}>
              {COPY.outIntro} <b>{COPY.raidName}</b>. {COPY.outKept}
            </Dm>
          </Moment>
        </ol>
        <HowAside view={view} />
      </div>
    </div>
  );
}

function HowAside({ view }: { view: IHowStepView }) {
  const commandsItems = view.commands.map((item) => (
    <HowCommand key={item.command} command={item.command} text={item.text} />
  ));

  const examplesItems = COPY.examples.map((example) => (
    <p className={SAY} key={example}>
      <i className='not-italic'>{example}</i>
    </p>
  ));

  return (
    <aside className={SIDE}>
      <div className={YOU}>
        <Frame
          name={view.youName}
          cls={view.youClass}
          role={view.youRole}
          you
        />
        <p className={YOU_LINE}>{view.youLine}</p>
      </div>
      <Cap as='h3' gap='md' lead='section'>
        {COPY.messageHeading}
      </Cap>
      <p className={WHERE}>{COPY.messageWhere}</p>
      {examplesItems}
      <Cap as='h3' gap='md' lead='section'>
        {COPY.commandHeading}
      </Cap>
      <dl className={CMDS}>{commandsItems}</dl>
      <p className={SITE}>
        <Icon name='open' />
        {COPY.site}
      </p>
    </aside>
  );
}

function HowCommand({ command, text }: { command: string; text: string }) {
  return (
    <>
      <dt className={CMD_T}>{command}</dt>
      <dd className={CMD_D}>{text}</dd>
    </>
  );
}

function Moment({
  icon,
  when,
  what,
  children
}: {
  icon: IconName;
  when: string;
  what: string;
  children: ReactNode;
}) {
  return (
    <li className={MOMENT}>
      <span className={CHIP}>
        <Icon name={icon} />
      </span>
      <div className={MOMENT_BODY}>
        <b className={MOMENT_WHEN}>{when}</b>
        <small className={MOMENT_WHAT}>{what}</small>
        {children}
      </div>
    </li>
  );
}

/** One message from the bot as it looks in a Discord DM: name, words, buttons. A picture, not a control. */
function Dm({
  children,
  buttons
}: {
  children: ReactNode;
  buttons: readonly string[];
}) {
  const buttonsItems = buttons.map((button) => (
    <span className={DM_BTN} key={button}>
      {button}
    </span>
  ));

  return (
    <div className={DM} aria-label={COPY.examplesLabel}>
      <img className={DM_IMG} src='/sigil.png' alt='' />
      <div className={DM_BODY}>
        <div className={DM_WHO}>
          <b className={DM_WHO_B}>{COPY.dmWho}</b>
          <span className={DM_WHO_SPAN}>{COPY.dmWhere}</span>
          <em className={DM_WHO_EM}>{COPY.dmExample}</em>
        </div>
        <p className={DM_TEXT}>{children}</p>
        <div className={DM_BTNS} aria-hidden='true'>
          <small className={DM_BTNS_SMALL}>{COPY.dmButtonsLabel}</small>
          {buttonsItems}
        </div>
      </div>
    </div>
  );
}

export function HowStep(props: IHowStepProps) {
  const view = useHowStep(props);

  return <HowStepView view={view} />;
}

export default HowStep;
