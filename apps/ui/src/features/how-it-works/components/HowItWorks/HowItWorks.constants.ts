/*
 * The public page that shows a player one raid week. Every sentence says what the product does, and the two example
 * messages are the bot's own (apps/api/src/bot/messages), cut to two lines each, with its own button labels.
 */
export const HOW_PATH = "/how-it-works";

export const HERO_ART = "setup-how";

export const COPY = {
  eyebrow: "For players",
  title: "How Raid Night works",
  lead: "The bot asks in Discord. You tap. Done.",
  weekLabel: "A raid week",
  factsLabel: "Good to know",
  who: "Raid Night",
  app: "App",
  // said in the bar of the conversation, so nobody takes the messages for pages of the site
  channel: "Direct message in Discord",
  start: "This is how the bot writes to you.",
  // narrow screens: the two things done once come first in the column, under a line of their own
  once: "Before your first raid",
  onSite: "On the site",
  signIn: "Sign in with Discord",
  signInNote: "No new account, no password.",
  openRaids: "Open your raids"
} as const;

export const MOMENTS = [
  {
    where: "site",
    title: "Join your community",
    text: "Open the invite link and sign in.",
    visual: { kind: "art", src: "/step-1.jpg", size: "step" }
  },
  {
    where: "site",
    title: "Say when you're free",
    text: "Add your character, then your hours.",
    visual: { kind: "art", src: "/step-3.jpg", size: "step" }
  },
  {
    where: "discord",
    title: "Monday: one question",
    text: "One tap keeps your availability.",
    visual: {
      kind: "message",
      time: "Mon 08:00",
      lines: [
        [
          { text: "Usual: ", strong: false },
          { text: "Wednesday", strong: true },
          { text: " 20:00 to 23:00.", strong: false }
        ],
        [{ text: "Is anything different this week?", strong: false }]
      ],
      buttons: ["Nothing changed", "Change a day"],
      primary: "Nothing changed"
    }
  },
  {
    where: "discord",
    title: "Can you come?",
    text: "Only a pressed yes signs you up.",
    visual: {
      kind: "message",
      time: "Thu 18:00",
      lines: [
        [
          { text: "The Barrow Deeps", strong: true },
          { text: ": Sunday at 20:00.", strong: false }
        ],
        [{ text: "It fits your availability. Can you come?", strong: false }]
      ],
      buttons: ["I can make it", "Can't make it"],
      primary: "I can make it"
    }
  },
  {
    where: "site",
    title: "Pick the loot you want",
    text: "Reserves lock when the raid starts.",
    visual: { kind: "art", src: "/bot-reserves.jpg", size: "emblem" }
  },
  {
    where: "discord",
    title: "A day before: your spot",
    text: "Sit one out? You move up next time.",
    visual: {
      kind: "message",
      time: "Sat 20:00",
      lines: [
        [
          { text: "You have a spot in ", strong: false },
          { text: "The Barrow Deeps", strong: true },
          { text: ".", strong: false }
        ],
        [{ text: "Role: Healer. You sit out: Amethrax.", strong: false }]
      ],
      buttons: ["Open the raid", "Can't make it"],
      primary: null
    }
  },
  {
    where: "discord",
    title: "Someone drops out",
    text: "The next player in line is asked.",
    visual: {
      kind: "message",
      time: "Sun 18:40",
      lines: [
        [
          { text: "A spot opened in ", strong: false },
          { text: "The Barrow Deeps", strong: true },
          { text: ".", strong: false }
        ],
        [{ text: "Role: Healer. The offer closes soon.", strong: false }]
      ],
      buttons: ["Take the spot", "Pass"],
      primary: "Take the spot"
    }
  }
] as const;

export const FACTS = [
  { icon: "help", text: "Ask why, always" },
  { icon: "out", text: "Can't make it? One tap" },
  { icon: "times", text: "No fixed raid nights" }
] as const;

/** The days of a bot message's time, written out for the line a chat draws between two days. */
export const DAYS: ReadonlyMap<string, string> = new Map([
  ["Mon", "Monday"],
  ["Tue", "Tuesday"],
  ["Wed", "Wednesday"],
  ["Thu", "Thursday"],
  ["Fri", "Friday"],
  ["Sat", "Saturday"],
  ["Sun", "Sunday"]
]);

// the painting sits behind the heading, centred, and fades into the page on every side
export const HERO = "relative -mt-5 flex flex-col items-center text-center";
export const HERO_PICTURE =
  "pointer-events-none block aspect-[2.6] w-[min(1040px,100%)] object-cover mix-blend-lighten select-none [mask-image:linear-gradient(to_right,transparent_2%,#000_26%,#000_74%,transparent_98%),linear-gradient(to_bottom,transparent_0%,#000_26%,#000_52%,transparent_94%)] [mask-composite:intersect] [-webkit-mask-composite:source-in] max-[720px]:-mx-4 max-[720px]:aspect-[1.75] max-[720px]:w-[calc(100%+32px)] max-[720px]:max-w-none";
export const HERO_TEXT = "relative -mt-[124px] max-[720px]:-mt-[72px]";
export const HERO_TITLE =
  "mx-0 mt-3 mb-0 text-[58px] leading-[1.02] tracking-[-.05em] whitespace-nowrap text-fg text-shadow-[0_2px_28px_rgba(0,0,0,.8)] max-[720px]:text-[33px] max-[380px]:text-[30px]";
export const HERO_LEAD =
  "mx-0 mt-4 mb-0 text-[20px] leading-[1.4] whitespace-nowrap text-fg-soft max-[720px]:mt-3 max-[720px]:text-[16.5px]";

/*
 * The conversation. On a wide screen it is three columns: the chat in the middle, drawn as one window by its rows,
 * and the notes in the gutters. Narrower, it is one column and the notes come between the messages; on a phone the
 * window has no frame, because the phone is the window.
 */
export const THREAD =
  "mx-auto mt-12 mb-0 grid max-w-[600px] list-none grid-cols-[minmax(0,1fr)] p-0 max-[720px]:mt-9 min-[721px]:max-[1239px]:rounded-[18px] min-[721px]:max-[1239px]:border min-[721px]:max-[1239px]:border-hairline min-[721px]:max-[1239px]:bg-panel min-[721px]:max-[1239px]:px-7 min-[721px]:max-[1239px]:pb-8 min-[1240px]:max-w-none min-[1240px]:grid-cols-[minmax(0,1fr)_minmax(0,580px)_minmax(0,1fr)] min-[1240px]:gap-x-10";
// a row of the window: it carries the window's ground and sides, so the rows read as one sheet
const ROW =
  "min-[1240px]:col-start-2 min-[1240px]:border-x min-[1240px]:border-hairline min-[1240px]:bg-panel min-[1240px]:px-8";

export const BAR_ROW = `${ROW} min-[1240px]:row-start-1 min-[1240px]:rounded-t-[18px] min-[1240px]:border-t`;
export const MESSAGE_ROW = `${ROW} pt-7 last:min-[1240px]:rounded-b-[18px] last:min-[1240px]:border-b last:min-[1240px]:pb-9`;
export const MESSAGE_PLACE = [
  "min-[1240px]:row-start-2",
  "min-[1240px]:row-start-3",
  "min-[1240px]:row-start-4",
  "min-[1240px]:row-start-5"
] as const;

// wide: one line, the place at its right end; on a phone the place goes under the name, as a chat's heading has it
export const BAR =
  "flex items-center gap-2.5 border-b border-hairline py-4 max-[720px]:grid max-[720px]:grid-cols-[auto_minmax(0,1fr)] max-[720px]:gap-x-3 max-[720px]:gap-y-1.5 min-[1240px]:-mx-8 min-[1240px]:px-8";
export const BAR_IMG =
  "size-7 flex-none rounded-full max-[720px]:row-span-2 max-[720px]:size-9";
export const BAR_NAME = "flex items-center gap-2";
export const BAR_WHO =
  "text-[15.5px] leading-none font-bold tracking-[-.01em] whitespace-nowrap text-fg";
export const BAR_APP =
  "rounded-[4px] bg-brass/15 px-[5px] py-[3px] text-[9.5px] leading-none font-extrabold tracking-[.1em] text-brass uppercase";
export const BAR_CHANNEL =
  "ml-auto flex items-center gap-1.5 max-[720px]:col-start-2 max-[720px]:ml-0 text-[13px] leading-none font-semibold whitespace-nowrap text-dim";
export const START =
  "mx-0 mt-6 mb-0 hidden text-center min-[1240px]:block text-[14.5px] leading-[1.4] whitespace-nowrap text-dim";

// the line a chat draws between two days: the day's name in the middle of a thin rule
export const DAY =
  "flex items-center gap-4 before:h-px before:flex-1 before:bg-rule/70 before:content-[''] after:h-px after:flex-1 after:bg-rule/70 after:content-['']";
export const DAY_NAME =
  "text-[12px] leading-none font-bold tracking-[.04em] whitespace-nowrap text-fg-soft";
export const ONCE_ROW = "pt-7 min-[1240px]:hidden";
export const MESSAGE = "mt-6";
// what the answer does, under the buttons, in line with the bot's words
export const AFTER =
  "mx-0 mt-3 mb-0 ml-12 text-[13.5px] leading-[1.4] whitespace-nowrap text-dim";

/*
 * A note. Narrow: a small painting and the words in a row, between two messages. Wide: the painting over the words,
 * in a gutter, with a thin line from its label to the edge of the window.
 */
const NOTE =
  "flex items-center gap-3 pt-6 min-[1240px]:row-span-2 min-[1240px]:flex-col min-[1240px]:gap-0 min-[1240px]:pt-0";
const NOTE_LEFT =
  "min-[1240px]:col-start-1 min-[1240px]:items-end min-[1240px]:text-right";
const NOTE_RIGHT =
  "min-[1240px]:col-start-3 min-[1240px]:items-start min-[1240px]:text-left";

export const NOTE_PLACE = [
  `${NOTE} ${NOTE_LEFT} min-[1240px]:row-start-1 min-[1240px]:self-start`,
  `${NOTE} ${NOTE_RIGHT} min-[1240px]:row-start-2 min-[1240px]:self-start min-[1240px]:pt-4`,
  `${NOTE} ${NOTE_LEFT} min-[1240px]:row-start-3 min-[1240px]:self-center`
] as const;
export const NOTE_ART = {
  step: "block aspect-[512/600] -ml-[18px] w-[54px] flex-none object-cover mix-blend-lighten min-[1240px]:ml-0 min-[1240px]:w-[164px]",
  emblem:
    "block aspect-square -ml-[18px] w-[54px] flex-none object-cover mix-blend-lighten min-[1240px]:ml-0 min-[1240px]:w-[136px]"
} as const;
export const NOTE_WORDS = "min-w-0";
// the label, and on a wide screen the line that ties the note to the window
const NOTE_LABEL = "relative flex items-center";
const NOTE_LINE =
  "min-[1240px]:before:absolute min-[1240px]:before:top-1/2 min-[1240px]:before:h-px min-[1240px]:before:w-7 min-[1240px]:before:bg-rule-strong/60 min-[1240px]:before:content-['']";

export const NOTE_LABEL_PLACE = [
  `${NOTE_LABEL} ${NOTE_LINE} min-[1240px]:justify-end min-[1240px]:before:left-[calc(100%+12px)]`,
  `${NOTE_LABEL} ${NOTE_LINE} min-[1240px]:before:right-[calc(100%+12px)]`,
  `${NOTE_LABEL} ${NOTE_LINE} min-[1240px]:justify-end min-[1240px]:before:left-[calc(100%+12px)]`
] as const;
export const NOTE_TITLE =
  "mx-0 mt-1.5 mb-0 text-[17px] leading-[1.25] font-semibold tracking-[-.02em] whitespace-nowrap text-fg min-[1240px]:mt-2.5 min-[1240px]:text-[21px]";
export const NOTE_TEXT =
  "mx-0 mt-0.5 mb-0 text-[14.5px] leading-[1.45] whitespace-nowrap text-muted min-[1240px]:mt-1 min-[1240px]:text-[15px]";

export const FACTS_LIST =
  "mx-0 mt-14 mb-0 flex list-none flex-wrap justify-center gap-x-12 gap-y-3.5 p-0 max-[720px]:mt-11 max-[720px]:flex-col max-[720px]:items-center";
export const FACT =
  "flex items-center gap-2.5 text-[15.5px] leading-[1.3] font-bold whitespace-nowrap text-fg";
export const NEXT = "mt-10 flex flex-col items-center gap-3 pb-6 text-center";
export const NEXT_NOTE = "m-0 text-[14px] text-dim";
