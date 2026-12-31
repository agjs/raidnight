import type { Meta, StoryObj } from "@storybook/react-vite";

import { SAMPLE_PLAYERS } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Frame, OpenFrame } from "@/components/ui/Frame/Frame";

const [BRAKK, MENDRA, VEXA, LUMEN, THISTLE, KORRIN] = SAMPLE_PLAYERS;

function nothing(): void {
  return undefined;
}

const meta = {
  title: "UI/Frame",
  component: Frame,
  args: { name: BRAKK.name, cls: BRAKK.cls, role: BRAKK.role },
  decorators: [
    (Story) => (
      <div className='max-w-[260px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Frame>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

function ClassFrames() {
  return SAMPLE_PLAYERS.map((player) => (
    <Frame
      key={player.name}
      name={player.name}
      cls={player.cls}
      role={player.role}
    />
  ));
}

/** One player per class colour, then each state a frame has in a line-up. */
export const AllStates: IStory = {
  name: "All states",
  render: () => (
    <Specimens stacked>
      <Specimen label='class colours and roles' wide>
        <div className='grid gap-1.5'>
          <ClassFrames />
        </div>
      </Specimen>
      <Specimen label='you' wide>
        <Frame name={MENDRA.name} cls={MENDRA.cls} role={MENDRA.role} you />
      </Specimen>
      <Specimen label='sitting out' wide>
        <Frame name={VEXA.name} cls={VEXA.cls} role={VEXA.role} out />
      </Specimen>
      <Specimen label='with a note' wide>
        <Frame
          name={LUMEN.name}
          cls={LUMEN.cls}
          role={LUMEN.role}
          note='late'
        />
      </Specimen>
      <Specimen label='pinned by a leader' wide>
        <Frame
          name={THISTLE.name}
          cls={THISTLE.cls}
          role={THISTLE.role}
          pinned
        />
      </Specimen>
      <Specimen label='a button (onPick)' wide>
        <Frame
          name={KORRIN.name}
          cls={KORRIN.cls}
          role={KORRIN.role}
          onPick={nothing}
        />
      </Specimen>
      <Specimen label='dragged over' wide>
        <Frame
          name={BRAKK.name}
          cls={BRAKK.cls}
          role={BRAKK.role}
          onPick={nothing}
          over
        />
      </Specimen>
      <Specimen label='lifted' wide>
        <Frame
          name={BRAKK.name}
          cls={BRAKK.cls}
          role={BRAKK.role}
          onPick={nothing}
          lifted
        />
      </Specimen>
    </Specimens>
  )
};

function OpenFrames() {
  return (
    <Specimens>
      <Specimen label='open place'>
        <OpenFrame role='healer' label='Open' />
      </Specimen>
      <Specimen label='open place a leader fills'>
        <OpenFrame
          role='healer'
          label='Open'
          pickLabel='Sign up a player as healer'
          onPick={nothing}
        />
      </Specimen>
      <Specimen label='open seat of a group'>
        <OpenFrame label='Open' onPick={nothing} />
      </Specimen>
    </Specimens>
  );
}

export const Open: IStory = { render: OpenFrames };
