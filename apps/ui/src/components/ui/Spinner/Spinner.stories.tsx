import type { Meta, StoryObj } from "@storybook/react-vite";

import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import { CharacterStepHow } from "@/components/core/CharacterStepHow/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { Spinner } from "./Spinner";
import { SPINNER_KINDS } from "./Spinner.constants";
import { SpinnerLookContext } from "./Spinner.context";
import type {
  ISpinnerLook,
  SpinnerKind,
  SpinnerStrength
} from "./Spinner.types";

const SIZES = [14, 15, 16, 17, 26] as const;

const SHOWN_SIZES = [15, 16, 26, 48] as const;

const KIND_NAMES: Record<SpinnerKind, string> = {
  ring: "Ring (today's)",
  moon: "Moon phases",
  hourglass: "Hourglass",
  lantern: "Lantern",
  pips: "Ready check",
  runes: "Rune ring",
  cast: "Cast bar"
};

const KIND_NOTES: Record<SpinnerKind, string> = {
  ring: "a quarter of a ring turns",
  moon: "the logo's moon wanes and waxes",
  hourglass: "sand runs, the glass turns over",
  lantern: "the flame and its glow breathe",
  pips: "five places fill, as a group does",
  runes: "two notched rings turn against each other",
  cast: "a cast bar fills and starts again"
};

const STRENGTHS = ["dim", "full", "brass"] as const;

const STRENGTH_NAMES: Record<SpinnerStrength, string> = {
  dim: "Dim (today's): the spinner fades with the button",
  full: "Full: the spinner keeps the button's own text colour",
  brass: "Brass: the spinner is brass"
};

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "inline-radio", options: [...SIZES, 48] },
    kind: { control: "inline-radio", options: SPINNER_KINDS },
    strength: { control: "inline-radio", options: STRENGTHS }
  }
} satisfies Meta<typeof Spinner>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

function EverySize() {
  return SIZES.map((size) => (
    <Specimen key={size} label={`${String(size)} px`}>
      <Spinner size={size} />
    </Specimen>
  ));
}

/** Each size, one per icon size it stands in for, and the colour it takes from the text round it. */
export const AllSizes: IStory = {
  name: "All sizes",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <EverySize />
      </Specimens>
      <Specimens>
        <Specimen label='in brass text'>
          <span className='text-brass'>
            <Spinner size={26} />
          </span>
        </Specimen>
        <Specimen label='in dim text'>
          <span className='text-dim'>
            <Spinner size={26} />
          </span>
        </Specimen>
      </Specimens>
    </Specimens>
  )
};

interface IKindProps {
  kind: SpinnerKind;
}

function CandidateRow({ kind }: IKindProps) {
  return (
    <div
      className='grid grid-cols-[150px_150px_1fr] items-center gap-x-6 gap-y-3 border-b border-hairline py-4'
      data-kind={kind}
    >
      <div className='flex flex-col'>
        <b className='text-[14px]'>{KIND_NAMES[kind]}</b>
        <span className='text-[12.5px] text-dim'>{KIND_NOTES[kind]}</span>
      </div>
      <div className='flex items-center gap-4 text-fg'>
        {SHOWN_SIZES.map((size) => (
          <Spinner key={size} kind={kind} size={size} />
        ))}
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <Button>
          <Spinner kind={kind} size={15} />
          Sign up
        </Button>
        <Button variant='steel'>
          <Spinner kind={kind} size={15} />
          Save
        </Button>
        <Button variant='bnet' size='small'>
          <Spinner kind={kind} size={16} />
          Verify
        </Button>
        <Button disabled>
          <Spinner kind={kind} size={15} />
          Sign up
        </Button>
        <span className='inline-flex text-brass'>
          <Spinner kind={kind} size={26} />
        </span>
      </div>
    </div>
  );
}

/**
 * Every drawing the spinner could be, the ring the app has today first. Each at 15, 16, 26 and 48 px on the page,
 * then inside an ivory, a steel and a Battle.net button, in the grey of a button that is waiting, and in brass.
 */
export const Candidates: IStory = {
  name: "Candidates",
  render: () => (
    <div className='max-w-[920px]'>
      <div className='grid grid-cols-[150px_150px_1fr] gap-x-6 text-[11.5px] font-semibold tracking-[.04em] text-dim uppercase'>
        <span>Candidate</span>
        <span>15, 16, 26, 48 px</span>
        <span>Ivory, steel, Battle.net, waiting, brass</span>
      </div>
      {SPINNER_KINDS.map((kind) => (
        <CandidateRow key={kind} kind={kind} />
      ))}
    </div>
  )
};

function nothing(): void {
  return undefined;
}

function IconCase() {
  const demo = usePressDemo("stuck");

  return (
    <Button onClick={demo.onPress}>
      <Icon name='tick' />
      Sign up
    </Button>
  );
}

function LabelCase() {
  const demo = usePressDemo("stuck");

  return (
    <Button variant='steel' onClick={demo.onPress}>
      Save the line-up
    </Button>
  );
}

function VerifyCase() {
  const demo = usePressDemo("stuck");

  return (
    <Button variant='bnet' size='small' onClick={demo.onPress}>
      <BattlenetMark />
      {SHELL_COPY.verifyButton}
    </Button>
  );
}

function CharacterStepCase() {
  const demo = usePressDemo("stuck");

  return (
    <CharacterStepHow
      outcomeText={null}
      onBattlenet={demo.onPress}
      onHand={nothing}
    />
  );
}

interface IHeldProps {
  label: string;
  look: ISpinnerLook;
}

/* The buttons of the app that wait longest, each pressed by the story and held in the loading state. */
function Held({ label, look }: IHeldProps) {
  return (
    <SpinnerLookContext value={look}>
      <Specimen label={label} wide>
        <div className='flex flex-wrap items-center gap-3'>
          <IconCase />
          <LabelCase />
          <VerifyCase />
        </div>
        <CharacterStepCase />
      </Specimen>
    </SpinnerLookContext>
  );
}

const PRESS_ALL: IStory["play"] = async ({ canvas, userEvent }) => {
  for (const control of canvas.queryAllByRole("button", {
    name: /Sign up|Save|Battle\.net/
  })) {
    await userEvent.click(control);
  }
};

/**
 * The loading state, held, once per candidate: an ivory button with an icon, a steel one with words only, the small
 * Battle.net button of the line under the top bar and the big one of the setup wizard. The story presses them all as
 * it opens and the actions never end.
 */
export const CandidatesLoading: IStory = {
  name: "Candidates in a loading button",
  render: () => (
    <Specimens stacked>
      {SPINNER_KINDS.map((kind) => (
        <Held
          key={kind}
          label={KIND_NAMES[kind]}
          look={{ kind, strength: "dim" }}
        />
      ))}
    </Specimens>
  ),
  play: PRESS_ALL
};

/**
 * The same held loading buttons, three ways. Today the whole button fades to 40% and the spinner fades with it.
 * In the other two the button takes the same faded look but the spinner stands over it at full strength.
 * Pick another drawing with the `kind` control.
 */
export const FullStrength: IStory = {
  name: "Spinner at full strength",
  args: { kind: "ring" },
  render: ({ kind = "ring" }) => (
    <Specimens stacked>
      {STRENGTHS.map((strength) => (
        <Held
          key={strength}
          label={STRENGTH_NAMES[strength]}
          look={{ kind, strength }}
        />
      ))}
    </Specimens>
  ),
  play: PRESS_ALL
};
