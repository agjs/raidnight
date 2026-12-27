import type { Meta, StoryObj } from "@storybook/react-vite";

import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { PressNote } from "@/lib/stories/PressNote";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { BattlenetMark } from "@/components/core/BattlenetMark/BattlenetMark";
import { CharacterStepHow } from "@/components/core/CharacterStepHow/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

const meta = {
  title: "Core/Battle.net buttons",
  component: BattlenetMark,
  argTypes: {
    size: { control: { type: "number", min: 12, max: 48 } }
  }
} satisfies Meta<typeof BattlenetMark>;

export default meta;

type IStory = StoryObj<typeof meta>;

/** The mark alone. */
export const Default: IStory = {
  name: "The mark"
};

interface ICaseProps {
  kind: PressDemoKind;
}

function nothing(): void {
  return undefined;
}

/*
 * The line under the top bar, written as components/core/VerifyLine writes it. The real line sends the browser to
 * Battle.net; here the press starts a slow action in its place, so nothing leaves the story.
 */
function VerifyLineCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='small: the line under the top bar (VerifyLine)' wide>
      <div className='flex w-full items-center justify-between gap-x-7 gap-y-3 border-b border-rule py-3'>
        <p className='m-0 flex flex-wrap items-center gap-x-[22px] gap-y-1.5 text-[14px] text-fg-soft'>
          <b>{SHELL_COPY.verifyHeading}</b>
          <span className='inline-flex items-center gap-[7px]'>
            <Icon name='tick' size={14} tone='brass' />
            {SHELL_COPY.gear}
          </span>
          <span className='inline-flex items-center gap-[7px]'>
            <Icon name='tick' size={14} tone='brass' />
            {SHELL_COPY.recipes}
          </span>
        </p>
        <Button variant='bnet' size='small' onClick={demo.onPress}>
          <BattlenetMark />
          {SHELL_COPY.verifyButton}
        </Button>
      </div>
      <PressNote demo={demo} />
    </Specimen>
  );
}

/* The first screen of the character step, the real component: its big button runs the slow action. */
function CharacterStepCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='big: the character step (CharacterStepHow)' wide>
      <CharacterStepHow
        outcomeText={null}
        onBattlenet={demo.onPress}
        onHand={nothing}
      />
      <PressNote demo={demo} />
    </Specimen>
  );
}

function Both({ kind }: ICaseProps) {
  return (
    <Specimens stacked>
      <VerifyLineCase kind={kind} />
      <CharacterStepCase kind={kind} />
    </Specimens>
  );
}

/**
 * Both buttons that send a player to Battle.net. Press one: for two seconds the spinner stands where the Battle.net
 * mark was, the words stay, and the button is disabled, so the trip cannot be started twice.
 */
export const BothButtons: IStory = {
  name: "Try it: press a button (takes 2 s)",
  render: () => <Both kind='slow' />
};

/** The small button alone, in the line every page shows to a player who has not verified. */
export const SmallButton: IStory = {
  name: "Try it: the small button",
  render: () => (
    <Specimens stacked>
      <VerifyLineCase kind='slow' />
    </Specimens>
  )
};

/** The big "Bring it from Battle.net" button of the setup wizard's character step. */
export const BigButton: IStory = {
  name: "Try it: the big button",
  render: () => (
    <Specimens stacked>
      <CharacterStepCase kind='slow' />
    </Specimens>
  )
};

/**
 * The loading state, held: the story presses both buttons as it opens and the action never ends. This is what a
 * player sees between the press and Battle.net's page.
 */
export const Loading: IStory = {
  name: "Loading",
  render: () => <Both kind='stuck' />,
  play: async ({ canvas, userEvent }) => {
    for (const button of canvas.getAllByRole("button", {
      name: /Battle\.net/
    })) {
      await userEvent.click(button);
    }
  }
};

/** The action fails after two seconds: both buttons come back as they were. */
export const Failing: IStory = {
  name: "Try it: the action fails",
  render: () => <Both kind='fails' />
};
