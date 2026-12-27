/**
 * How the planner works, for a player, to take in on a phone from a link pasted in Discord. The page is the
 * conversation: one direct-message thread with the bot, day by day, each message shown answered. The three things
 * done on the site stand beside it as notes, at the point in the week where they happen. It is open to everyone,
 * signed in or not, and nothing in the conversation is a control.
 */
import { cn } from "@/lib/classnames/cn";

import { DiscordMessage } from "@/components/core/DiscordMessage/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  AFTER,
  BAR,
  BAR_APP,
  BAR_CHANNEL,
  BAR_IMG,
  BAR_NAME,
  BAR_ROW,
  BAR_WHO,
  COPY,
  DAY,
  DAY_NAME,
  FACT,
  FACTS_LIST,
  HERO,
  HERO_ART,
  HERO_LEAD,
  HERO_PICTURE,
  HERO_TEXT,
  HERO_TITLE,
  MESSAGE,
  MESSAGE_PLACE,
  MESSAGE_ROW,
  NEXT,
  NEXT_NOTE,
  NOTE_ART,
  NOTE_LABEL_PLACE,
  NOTE_PLACE,
  NOTE_TEXT,
  NOTE_TITLE,
  NOTE_WORDS,
  ONCE_ROW,
  START,
  THREAD
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import { useHowItWorks } from "@/features/how-it-works/components/HowItWorks/HowItWorks.hooks";
import type {
  HowEntry,
  IHowFact,
  IHowItWorksViewProps,
  IHowMessageEntry,
  IHowMessagePart,
  IHowNextStep,
  IHowNoteEntry
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.types";
import { lineKey } from "@/features/how-it-works/components/HowItWorks/HowItWorks.utils";

function Line({ line }: { line: readonly IHowMessagePart[] }) {
  const parts = line.map((part) =>
    part.strong ? (
      <b key={part.text}>{part.text}</b>
    ) : (
      <span key={part.text}>{part.text}</span>
    )
  );

  return <span className='block'>{parts}</span>;
}

/** The top of the conversation: who it is with, and that it is a direct message in Discord. */
function Bar() {
  return (
    <li className={BAR_ROW}>
      <div className={BAR}>
        <img className={BAR_IMG} src='/sigil.png' alt='' />
        <div className={BAR_NAME}>
          <b className={BAR_WHO}>{COPY.who}</b>
          <span className={BAR_APP}>{COPY.app}</span>
        </div>
        <span className={BAR_CHANNEL}>
          <Icon name='chat' size={14} tone='brass' />
          {COPY.channel}
        </span>
      </div>
      <p className={START}>{COPY.start}</p>
    </li>
  );
}

/** Narrow screens only: the line over the two things done once, drawn as the days are. */
function Once() {
  return (
    <li className={ONCE_ROW}>
      <div className={DAY}>
        <span className={DAY_NAME}>{COPY.once}</span>
      </div>
    </li>
  );
}

function Message({ entry }: { entry: IHowMessageEntry }) {
  const lines = entry.message.lines.map((line) => (
    <Line key={lineKey(line)} line={line} />
  ));

  return (
    <li className={cn(MESSAGE_ROW, MESSAGE_PLACE[entry.place])}>
      <div className={DAY}>
        <span className={DAY_NAME}>{entry.day}</span>
      </div>
      <h2 className='sr-only'>{entry.title}</h2>
      <div className={MESSAGE}>
        <DiscordMessage
          buttons={entry.message.buttons}
          primary={entry.message.primary ?? undefined}
          tapped={entry.tapped}
          time={entry.clock}
        >
          {lines}
        </DiscordMessage>
      </div>
      <p className={AFTER}>{entry.text}</p>
    </li>
  );
}

function Note({ entry }: { entry: IHowNoteEntry }) {
  return (
    <li className={cn(NOTE_PLACE[entry.place])}>
      <img className={NOTE_ART[entry.art.size]} src={entry.art.src} alt='' />
      <div className={NOTE_WORDS}>
        <div className={cn(NOTE_LABEL_PLACE[entry.place])}>
          <Cap as='span'>{COPY.onSite}</Cap>
        </div>
        <h2 className={NOTE_TITLE}>{entry.title}</h2>
        <p className={NOTE_TEXT}>{entry.text}</p>
      </div>
    </li>
  );
}

function Entry({ entry }: { entry: HowEntry }) {
  if (entry.kind === "note") {
    return <Note entry={entry} />;
  }

  return <Message entry={entry} />;
}

function Fact({ fact }: { fact: IHowFact }) {
  return (
    <li className={FACT}>
      <Icon name={fact.icon} size={20} tone='brass' />
      {fact.text}
    </li>
  );
}

function NextStep({ next }: { next: IHowNextStep }) {
  return (
    <div className={NEXT}>
      {next.to !== null && (
        <LinkButton to={next.to}>
          {next.label}
          <Icon name='open' />
        </LinkButton>
      )}
      {next.href !== null && (
        <LinkButton href={next.href}>
          {next.label}
          <Icon name='open' />
        </LinkButton>
      )}
      {next.note !== null && <p className={NEXT_NOTE}>{next.note}</p>}
    </div>
  );
}

export function HowItWorksView({ view }: IHowItWorksViewProps) {
  const entries = view.entries.map((entry) => (
    <Entry key={entry.title} entry={entry} />
  ));
  const facts = view.facts.map((fact) => <Fact key={fact.text} fact={fact} />);

  return (
    <>
      <header className={HERO}>
        <img className={HERO_PICTURE} src={`/${HERO_ART}.jpg`} alt='' />
        <div className={HERO_TEXT}>
          <Cap>{COPY.eyebrow}</Cap>
          <h1 className={HERO_TITLE}>{COPY.title}</h1>
          <p className={HERO_LEAD}>{COPY.lead}</p>
        </div>
      </header>
      <ol className={THREAD} aria-label={COPY.weekLabel}>
        <Bar />
        <Once />
        {entries}
      </ol>
      <ul className={FACTS_LIST} aria-label={COPY.factsLabel}>
        {facts}
      </ul>
      <NextStep next={view.next} />
    </>
  );
}

export function HowItWorks() {
  const view = useHowItWorks();

  return <HowItWorksView view={view} />;
}

export default HowItWorks;
